import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";

import { SIDEBAR_APPS } from "./src/shared/microfrontend/sidebar-apps";

const apiProxyTarget = process.env.VITE_API_PROXY_TARGET ?? "http://127.0.0.1:8080";
const projectFile = (path: string) => fileURLToPath(new URL(path, import.meta.url));

const remoteAppIds = SIDEBAR_APPS.map((app) => app.appId);
const requiredRemoteExports = ["mount", "update", "unmount", "provider"] as const;

function remoteEntryHtml(appId: string, moduleUrl: string) {
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SolutionBench · ${appId}</title>
  </head>
  <body>
    <script>
      (function () {
        import(${JSON.stringify(moduleUrl)}).then(function (module) {
          if (typeof __GARFISH_EXPORTS__ === "undefined") {
            throw new Error("Garfish export environment is unavailable");
          }
          if (!module.provider) {
            throw new Error("SolutionBench remote module did not export a provider");
          }
          __GARFISH_EXPORTS__.registerProvider(module.provider);
        }).catch(function (error) {
          console.error(${JSON.stringify(`[SolutionBench ${appId} remote] bootstrap failed`)}, error);
        });
      })();
    </script>
  </body>
</html>`;
}

function remoteBootstrapPlugin(): Plugin {
  const remoteApp = new Set<string>(remoteAppIds);
  return {
    name: "solutionbench-remote-bootstrap",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.method !== "GET" && request.method !== "HEAD") {
          next();
          return;
        }
        const pathname = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
        const match = pathname.match(/^\/remotes\/([^/]+)\/index\.html$/);
        if (!match || !remoteApp.has(match[1])) {
          next();
          return;
        }
        response.statusCode = 200;
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.setHeader("Cache-Control", "no-store");
        response.end(
          remoteEntryHtml(match[1], `/remotes/${match[1]}/index.tsx`)
        );
      });
    },
    generateBundle(_options, bundle) {
      for (const appId of remoteAppIds) {
        const entryName = `remote-${appId}`;
        const entry = Object.values(bundle).find(
          (item) => item.type === "chunk" && item.isEntry && item.name === entryName
        );
        if (!entry || entry.type !== "chunk") {
          this.error(`Missing Vite remote entry chunk: ${entryName}`);
          continue;
        }
        const missingExports = requiredRemoteExports.filter(
          (exportName) => !entry.exports.includes(exportName)
        );
        if (missingExports.length > 0) {
          this.error(
            `Remote entry ${entryName} is missing exports: ${missingExports.join(", ")}`
          );
        }
        this.emitFile({
          type: "asset",
          fileName: `remotes/${appId}/index.html`,
          source: remoteEntryHtml(appId, `/${entry.fileName}`)
        });
      }
    }
  };
}

const remoteInputs = Object.fromEntries(
  remoteAppIds.map((appId) => [
    `remote-${appId}`,
    projectFile(`./remotes/${appId}/index.tsx`)
  ])
);

export default defineConfig({
  plugins: [react(), tailwindcss(), remoteBootstrapPlugin()],
  resolve: {
    alias: {
      "@": projectFile("./src")
    }
  },
  build: {
    rollupOptions: {
      input: {
        host: projectFile("./index.html"),
        ...remoteInputs
      },
      preserveEntrySignatures: "strict"
    }
  },
  server: {
    host: "127.0.0.1",
    port: 5173,
    watch: { ignored: ["**/test-results*/**", "**/playwright-report/**"] },
    proxy: {
      "/api": { target: apiProxyTarget, headers: process.env.SOLUTIONBENCH_API_TOKEN ? { Authorization: `Bearer ${process.env.SOLUTIONBENCH_API_TOKEN}` } : {} },
      "/healthz": apiProxyTarget
    }
  },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    include: ["src/**/*.test.{ts,tsx}", "remotes/**/*.test.{ts,tsx}"]
  }
});
