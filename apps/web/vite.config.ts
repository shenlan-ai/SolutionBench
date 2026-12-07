import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";

const apiProxyTarget = process.env.VITE_API_PROXY_TARGET ?? "http://127.0.0.1:8080";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url))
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
    include: ["src/**/*.test.{ts,tsx}"],
    testTimeout: 15_000
  }
});
