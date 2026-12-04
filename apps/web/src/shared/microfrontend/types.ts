import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";

import type { api } from "../../api";
import { sidebarAppIds, type SidebarAppId } from "./sidebar-apps";

export { sidebarAppIds };
export type { SidebarAppId };

export type AppLocale = "zh-CN" | "en";

export type NavigateOptions = {
  replace?: boolean;
};

export type NavigateTarget =
  | string
  | {
      to: string;
      params?: Record<string, string | number>;
      replace?: boolean;
    };

export type MicroAppProps = {
  appId: SidebarAppId;
  basename: string;
  pathname: string;
  locale: AppLocale;
  api: typeof api;
  queryClient: QueryClient;
  navigate: (to: NavigateTarget, options?: NavigateOptions) => void;
  renderRemoteContent?: (content: ReactNode) => void;
  clearRemoteContent?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
  registerDraftSave?: (handler: (() => Promise<void>) | undefined) => void;
  setDraftResourceName?: (name: string | undefined) => void;
  onRemoteError?: (error: unknown) => void;
};

export type RemoteModule = {
  mount(container: Element, props: MicroAppProps): void | Promise<void>;
  update?(container: Element, props: MicroAppProps): void | Promise<void>;
  unmount(container: Element): void | Promise<void>;
};
