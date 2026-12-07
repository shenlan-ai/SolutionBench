import type { ReactNode } from "react";

import { useAppPathname } from "./navigation";
import { normalizePathname } from "./routes";
import type { MicroAppProps } from "./types";

export function RemoteRoute({
  listPath,
  list,
  detail
}: {
  listPath: string;
  list: ReactNode;
  detail?: ReactNode;
}) {
  const pathname = useAppPathname();
  return normalizePathname(pathname) === normalizePathname(listPath) ? list : detail ?? list;
}

export function publishRemotePage(runtime: MicroAppProps, page: ReactNode) {
  if (!runtime.renderRemoteContent) {
    throw new Error("Remote entry requires the host content bridge");
  }
  runtime.renderRemoteContent(page);
}

export function clearRemotePage(runtime: MicroAppProps) {
  runtime.clearRemoteContent?.();
}
