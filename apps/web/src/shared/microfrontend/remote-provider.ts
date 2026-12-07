import type { interfaces } from "@garfish/core";

import type { MicroAppProps } from "./types";

export type RemoteProvider = interfaces.Provider & {
  update?: (props: MicroAppProps) => void | Promise<void>;
};

export type GarfishRemoteExports = {
  provider?: RemoteProvider;
  registerProvider?: (provider: RemoteProvider) => void;
};

declare const __GARFISH_EXPORTS__: GarfishRemoteExports | undefined;

export function exposeRemoteProvider(provider: RemoteProvider): boolean {
  if (typeof __GARFISH_EXPORTS__ === "undefined" || !__GARFISH_EXPORTS__) {
    return false;
  }

  __GARFISH_EXPORTS__.provider = provider;
  return true;
}
