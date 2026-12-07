import type { interfaces } from "@garfish/core";

import {
  clearRemoteProvider,
  registerRemoteProvider
} from "./provider-registry";
import type { RemoteProvider } from "./remote-provider";
import { SIDEBAR_APPS } from "./sidebar-apps";
import type { MicroAppProps, SidebarAppId } from "./types";

function appIdForRemoteName(name: string): SidebarAppId {
  const app = SIDEBAR_APPS.find((candidate) => candidate.remoteName === name);
  if (!app) {
    throw new Error(`Unknown Garfish remote: ${name}`);
  }
  return app.appId;
}

function remoteProps(appInfo: interfaces.AppInfo): MicroAppProps {
  const props = appInfo.props as MicroAppProps | undefined;
  if (!props) {
    throw new Error(`Remote ${appInfo.name} was loaded without host runtime props`);
  }
  return props;
}

export function createGarfishLoader() {
  return (
    provider: interfaces.Provider | undefined,
    appInfo: interfaces.AppInfo
  ): interfaces.LoaderResult | void => {
    const props = remoteProps(appInfo);
    try {
      if (!provider || typeof provider !== "object") {
        throw new Error(
          `Remote ${appInfo.name} must expose __GARFISH_EXPORTS__.provider before customLoader starts`
        );
      }
      if (typeof provider.render !== "function" || typeof provider.destroy !== "function") {
        throw new Error(`Remote ${appInfo.name} provider must expose render and destroy`);
      }

      registerRemoteProvider(appIdForRemoteName(appInfo.name), provider as RemoteProvider);
    } catch (error) {
      props.onRemoteError?.(error);
      throw error;
    }
  };
}

export function releaseGarfishProvider(appInfo: interfaces.AppInfo) {
  clearRemoteProvider(appIdForRemoteName(appInfo.name));
}
