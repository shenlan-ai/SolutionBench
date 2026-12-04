import GarfishInstance, { type interfaces } from "garfish";

import {
  createGarfishLoader,
  releaseGarfishProvider
} from "../shared/microfrontend/garfish-loader";
import { getRemoteProvider } from "../shared/microfrontend/provider-registry";
import type { SidebarApp } from "../shared/microfrontend/sidebar-apps";
import type { MicroAppProps } from "../shared/microfrontend/types";

export type MountRemoteOptions = {
  app: SidebarApp;
  container: Element;
  props: MicroAppProps;
};

export type RemoteMountHandle = {
  ready: Promise<void>;
  update: (props: MicroAppProps) => Promise<void>;
  unmount: () => Promise<void>;
};

export type MountRemote = (options: MountRemoteOptions) => RemoteMountHandle;

let garfish: typeof GarfishInstance | undefined;
let remoteLoadAttempt = 0;

function entryForAttempt(entry: string) {
  // Garfish 1.19 keeps rejected Loader promises by URL, so a retry needs a fresh URL.
  const separator = entry.includes("?") ? "&" : "?";
  return `${entry}${separator}solutionbench_attempt=${++remoteLoadAttempt}`;
}

function getGarfish() {
  if (garfish) return garfish;
  if (GarfishInstance.running) {
    throw new Error("Garfish was started before the SolutionBench host runtime was configured");
  }

  GarfishInstance.run({
    disablePreloadApp: true,
    customLoader: createGarfishLoader(),
    sandbox: {
      snapshot: false,
      strictIsolation: false,
      fixBaseUrl: false,
      fixStaticResourceBaseUrl: true
    }
  });
  garfish = GarfishInstance;
  return garfish;
}

export const mountGarfishRemote: MountRemote = ({ app, container, props }) => {
  const entry = entryForAttempt(app.remoteEntry);
  let disposed = false;
  let instance: interfaces.App | null = null;
  let unmountPromise: Promise<void> | undefined;

  const report = (error: unknown) => {
    if (!disposed) props.onRemoteError?.(error);
  };

  const ready = (async () => {
    try {
      const runtime = await Promise.resolve(getGarfish());
      const loadedInstance = await runtime.loadApp(app.remoteName, {
        entry,
        basename: app.routePrefix,
        domGetter: () => container,
        props,
        cache: false,
        asyncProviderTimeout: 5000,
        sandbox: {
          snapshot: false,
          strictIsolation: false,
          fixBaseUrl: false,
          fixStaticResourceBaseUrl: true
        }
      });
      instance = loadedInstance;
      if (!loadedInstance) {
        throw new Error(`Garfish could not load remote: ${app.remoteName}`);
      }

      if (disposed) return;

      const mounted = await loadedInstance.mount();
      if (disposed) return;
      if (!mounted) {
        throw new Error(`Garfish could not mount remote: ${app.remoteName}`);
      }
    } catch (error) {
      report(error);
      throw error;
    }
  })();

  const unmount = () => {
    if (unmountPromise) return unmountPromise;
    disposed = true;
    unmountPromise = (async () => {
      await ready.catch(() => undefined);
      const current = instance;
      instance = null;
      try {
        if (current) await current.unmount();
      } finally {
        releaseGarfishProvider({
          name: app.remoteName,
          entry: app.remoteEntry
        });
      }
    })();
    return unmountPromise;
  };

  return {
    ready,
    update: async (nextProps) => {
      if (disposed) return;
      const provider = getRemoteProvider(app.appId);
      await provider?.update?.(nextProps);
    },
    unmount
  };
};
