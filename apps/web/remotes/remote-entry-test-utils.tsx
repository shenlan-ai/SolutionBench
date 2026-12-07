import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { MicroAppRuntimeProvider } from "../src/shared/microfrontend/navigation";
import type {
  MicroAppProps,
  RemoteModule,
  SidebarAppId
} from "../src/shared/microfrontend/types";

type RemoteEntry = Pick<RemoteModule, "mount" | "update" | "unmount">;

type LifecycleOptions = {
  appId: SidebarAppId;
  entry: RemoteEntry;
  basename: string;
  listPath: string;
};

type RoutedOptions = LifecycleOptions & {
  detailPath: string;
  listMarker: string;
  detailMarker: string;
};

export function runtimeProps(
  appId: SidebarAppId,
  basename: string,
  pathname: string
): MicroAppProps {
  return {
    appId,
    basename,
    pathname,
    locale: "zh-CN",
    api: {} as MicroAppProps["api"],
    queryClient: {} as MicroAppProps["queryClient"],
    navigate: vi.fn()
  };
}

export function mountEntry({
  appId,
  entry,
  basename,
  listPath
}: LifecycleOptions) {
  let publishedNode: ReactNode;
  let publishedProps: MicroAppProps | undefined;
  let activeProps: MicroAppProps | undefined;
  const renderRemoteContent = vi.fn((content: ReactNode) => {
    publishedNode = content;
    publishedProps = activeProps;
  });
  const clearRemoteContent = vi.fn(() => {
    publishedNode = undefined;
    publishedProps = undefined;
  });
  const currentProps: MicroAppProps = {
    ...runtimeProps(appId, basename, listPath),
    renderRemoteContent,
    clearRemoteContent
  };
  activeProps = currentProps;
  const container = document.createElement("div");

  entry.mount(container, currentProps);

  return {
    container,
    currentProps,
    renderRemoteContent,
    clearRemoteContent,
    published: () => ({ node: publishedNode, props: publishedProps }),
    update: (nextProps: MicroAppProps) => {
      activeProps = nextProps;
      entry.update?.(container, nextProps);
      return nextProps;
    }
  };
}

export function mountAndRender(options: LifecycleOptions) {
  const mounted = mountEntry(options);
  const view = renderPublished(mounted.published().node, mounted.currentProps);
  return { ...mounted, view };
}

export function renderPublished(node: ReactNode, props: MicroAppProps) {
  return render(
    <MicroAppRuntimeProvider value={props}>{node}</MicroAppRuntimeProvider>
  );
}

export function defineSimpleRemoteEntryTests({
  appId,
  entry,
  basename,
  listPath,
  marker
}: LifecycleOptions & { marker: string }) {
  describe(`${appId} remote entry`, () => {
    it("publishes only a ReactNode through the host bridge", () => {
      const mounted = mountAndRender({ appId, entry, basename, listPath });

      expect(screen.getByText(marker)).toBeVisible();
      expect(mounted.container).toBeEmptyDOMElement();
      expect(mounted.published().props?.appId).toBe(appId);
    });

    it("updates the published node with the latest host props", () => {
      const mounted = mountEntry({ appId, entry, basename, listPath });
      const nextProps = {
        ...mounted.currentProps,
        pathname: listPath,
        locale: "en" as const
      };

      mounted.update(nextProps);

      expect(mounted.renderRemoteContent).toHaveBeenCalledTimes(2);
      expect(mounted.published().props).toBe(nextProps);
    });

    it("ignores updates and unmounts from a stale container", () => {
      const mounted = mountEntry({ appId, entry, basename, listPath });
      const stale = document.createElement("div");

      entry.update?.(stale, runtimeProps(appId, basename, `${listPath}/stale`));
      entry.unmount(stale);

      expect(mounted.renderRemoteContent).toHaveBeenCalledTimes(1);
      expect(mounted.clearRemoteContent).not.toHaveBeenCalled();
    });

    it("clears host content when the active remote unmounts", () => {
      const mounted = mountEntry({ appId, entry, basename, listPath });

      entry.unmount(mounted.container);

      expect(mounted.clearRemoteContent).toHaveBeenCalledTimes(1);
      expect(mounted.published().node).toBeUndefined();
    });
  });
}

export function defineRoutedRemoteEntryTests({
  appId,
  entry,
  basename,
  listPath,
  detailPath,
  listMarker,
  detailMarker
}: RoutedOptions) {
  describe(`${appId} remote entry`, () => {
    it("publishes the list route through the host bridge", () => {
      const mounted = mountAndRender({ appId, entry, basename, listPath });

      expect(screen.getByText(listMarker)).toBeVisible();
      expect(screen.queryByText(detailMarker)).not.toBeInTheDocument();
      expect(mounted.container).toBeEmptyDOMElement();
    });

    it("updates to the detail route without creating a remote React root", () => {
      const mounted = mountEntry({ appId, entry, basename, listPath });
      const nextProps = { ...mounted.currentProps, pathname: detailPath };

      mounted.update(nextProps);
      renderPublished(mounted.published().node, nextProps);

      expect(screen.getByText(detailMarker)).toBeVisible();
      expect(screen.queryByText(listMarker)).not.toBeInTheDocument();
      expect(mounted.container).toBeEmptyDOMElement();
    });

    it("ignores updates and unmounts from a stale container", () => {
      const mounted = mountEntry({ appId, entry, basename, listPath });
      const stale = document.createElement("div");

      entry.update?.(stale, runtimeProps(appId, basename, detailPath));
      entry.unmount(stale);

      expect(mounted.renderRemoteContent).toHaveBeenCalledTimes(1);
      expect(mounted.clearRemoteContent).not.toHaveBeenCalled();
    });

    it("clears host content when the active remote unmounts", () => {
      const mounted = mountEntry({ appId, entry, basename, listPath });

      entry.unmount(mounted.container);

      expect(mounted.clearRemoteContent).toHaveBeenCalledTimes(1);
      expect(mounted.published().node).toBeUndefined();
    });
  });
}
