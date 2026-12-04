/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode
} from "react";

import { buildRoutePath, routeParam } from "./routes";
import type {
  MicroAppProps,
  NavigateOptions,
  NavigateTarget
} from "./types";

const MicroAppRuntimeContext = createContext<MicroAppProps | null>(null);

export function MicroAppRuntimeProvider({
  value,
  children
}: {
  value: MicroAppProps;
  children: ReactNode;
}) {
  return (
    <MicroAppRuntimeContext.Provider value={value}>
      {children}
    </MicroAppRuntimeContext.Provider>
  );
}

export function useMicroAppRuntime() {
  const runtime = useContext(MicroAppRuntimeContext);
  if (!runtime) {
    throw new Error("useMicroAppRuntime must be used inside MicroAppRuntimeProvider");
  }
  return runtime;
}

export function useAppNavigate() {
  const { navigate } = useMicroAppRuntime();
  return useCallback(
    (to: NavigateTarget, options?: NavigateOptions) => navigate(to, options),
    [navigate]
  );
}

export function useAppRouteParam(key: string) {
  const { pathname } = useMicroAppRuntime();
  return routeParam(pathname, key);
}

export function useAppPathname() {
  return useMicroAppRuntime().pathname;
}

export function AppLink({
  to,
  params,
  replace,
  onClick,
  target,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  params?: Record<string, string | number>;
  replace?: boolean;
}) {
  const navigate = useAppNavigate();
  const href = buildRoutePath(to, params);
  const activate = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || target === "_blank") return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate({ to, params, replace });
  };
  return <a {...props} href={href} target={target} onClick={activate} />;
}
