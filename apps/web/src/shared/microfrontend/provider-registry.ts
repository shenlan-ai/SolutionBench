import type { RemoteProvider } from "./remote-provider";
import type { SidebarAppId } from "./types";

const activeProviders = new Map<SidebarAppId, RemoteProvider>();

export function registerRemoteProvider(appId: SidebarAppId, provider: RemoteProvider) {
  activeProviders.set(appId, provider);
}

export function getRemoteProvider(appId: SidebarAppId): RemoteProvider | undefined {
  return activeProviders.get(appId);
}

export function clearRemoteProvider(appId: SidebarAppId) {
  activeProviders.delete(appId);
}
