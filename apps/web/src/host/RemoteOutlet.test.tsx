import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SlProvider } from "@shenlan/ui";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RemoteOutlet, type RemoteOutletStatus } from "./RemoteOutlet";
import type {
  MountRemote,
  MountRemoteOptions,
  RemoteMountHandle
} from "./garfish-runtime";
import { I18nProvider } from "../i18n";
import {
  HOST_LOCATION_EVENT,
  HostNavigationProvider
} from "../shared/microfrontend/HostNavigationProvider";
import { useMicroAppRuntime } from "../shared/microfrontend/navigation";
import { SIDEBAR_APPS } from "../shared/microfrontend/sidebar-apps";
import type { MicroAppProps } from "../shared/microfrontend/types";

function deferred() {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<void>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function navigateTo(pathname: string) {
  act(() => {
    window.history.pushState(null, "", pathname);
    window.dispatchEvent(new Event(HOST_LOCATION_EVENT));
  });
}

function renderOutlet(
  pathname: string,
  mountRemote: MountRemote,
  onStatusChange?: (status: RemoteOutletStatus) => void
) {
  window.history.replaceState(null, "", pathname);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <I18nProvider initialLanguage="zh-CN">
        <HostNavigationProvider>
          <SlProvider surface="workbench" locale="zh-CN">
            <RemoteOutlet mountRemote={mountRemote} onStatusChange={onStatusChange} />
          </SlProvider>
        </HostNavigationProvider>
      </I18nProvider>
    </QueryClientProvider>
  );
}

function publishPath(props: MicroAppProps) {
  props.renderRemoteContent?.(
    <div data-testid="remote-page" data-pathname={props.pathname}>
      {props.pathname}
    </div>
  );
}

function bridgedHandle(
  { props }: MountRemoteOptions,
  publish: (props: MicroAppProps) => void = publishPath
): RemoteMountHandle {
  publish(props);
  return {
    ready: Promise.resolve(),
    update: vi.fn(async (nextProps) => publish(nextProps)),
    unmount: vi.fn(async () => props.clearRemoteContent?.())
  };
}

const bridgedMount: MountRemote = (options) => bridgedHandle(options);

describe("RemoteOutlet", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem("solutionbench.language", "zh-CN");
  });

  it.each(SIDEBAR_APPS.map((app) => [app.routePrefix, app.appId] as const))(
    "loads one remote for %s",
    async (pathname, appId) => {
      const { container } = renderOutlet(pathname, bridgedMount);

      await waitFor(() => {
        expect(container.querySelector(`[data-remote-app="${appId}"]`)).toHaveAttribute(
          "data-remote-state",
          "ready"
        );
      });
      expect(screen.getByTestId("remote-page")).toHaveAttribute("data-pathname", pathname);
      expect(container.querySelectorAll(".remote-stage")).toHaveLength(1);
      expect(screen.getAllByTestId("remote-page")).toHaveLength(1);
    }
  );

  it("unmounts the old remote before mounting the next sidebar remote", async () => {
    const events: string[] = [];
    let active = 0;
    const mountRemote: MountRemote = (options) => {
      const { app } = options;
      events.push(`mount:${app.appId}`);
      active += 1;
      publishPath(options.props);
      return {
        ready: Promise.resolve(),
        update: vi.fn(async (props) => publishPath(props)),
        unmount: vi.fn(async () => {
          active -= 1;
          events.push(`unmount:${app.appId}`);
          options.props.clearRemoteContent?.();
        })
      };
    };

    const { container } = renderOutlet("/overview", mountRemote);
    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="overview"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });

    navigateTo("/tasks");

    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="tasks"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });
    expect(events).toEqual([
      "mount:overview",
      "unmount:overview",
      "mount:tasks"
    ]);
    expect(active).toBe(1);
    expect(container.querySelectorAll(".remote-stage")).toHaveLength(1);
  });

  it("updates the same remote for list and detail routes without remounting", async () => {
    const handle: RemoteMountHandle = {
      ready: Promise.resolve(),
      update: vi.fn(async (props) => publishPath(props)),
      unmount: vi.fn(async () => undefined)
    };
    const mountRemote = vi.fn<MountRemote>((options) => {
      publishPath(options.props);
      return handle;
    });

    const { container } = renderOutlet("/datasets", mountRemote);
    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="datasets"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });

    navigateTo("/datasets/customer-data");

    await waitFor(() => {
      expect(screen.getByTestId("remote-page")).toHaveAttribute(
        "data-pathname",
        "/datasets/customer-data"
      );
    });
    expect(mountRemote).toHaveBeenCalledTimes(1);
    expect(handle.unmount).not.toHaveBeenCalled();
  });

  it("renders remote pages inside the host runtime provider", async () => {
    function RuntimeProbe() {
      const runtime = useMicroAppRuntime();
      return (
        <div data-testid="runtime-probe">
          {runtime.appId}:{runtime.pathname}:{runtime.locale}
        </div>
      );
    }
    const mountRemote = vi.fn<MountRemote>((options) => {
      options.props.renderRemoteContent?.(<RuntimeProbe />);
      return {
        ready: Promise.resolve(),
        update: vi.fn(async () => undefined),
        unmount: vi.fn(async () => options.props.clearRemoteContent?.())
      };
    });

    const { container } = renderOutlet("/schedules", mountRemote);

    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="schedules"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });
    expect(screen.getByTestId("runtime-probe")).toHaveTextContent(
      "schedules:/schedules:zh-CN"
    );
  });

  it("recovers from a failed remote through the retry action", async () => {
    let attempt = 0;
    const mountRemote: MountRemote = (options) => {
      attempt += 1;
      if (attempt === 1) {
        return {
          ready: Promise.reject(new Error("remote unavailable")),
          update: vi.fn(async () => undefined),
          unmount: vi.fn(async () => undefined)
        };
      }
      return bridgedHandle(options);
    };

    const { container } = renderOutlet("/runs", mountRemote);
    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="runs"]')).toHaveAttribute(
        "data-remote-state",
        "error"
      );
    });

    fireEvent.click(screen.getByRole("button", { name: "重试" }));

    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="runs"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });
    expect(attempt).toBe(2);
  });

  it("ignores a late ready from a remote that was already navigated away", async () => {
    const overviewReady = deferred();
    const statuses: RemoteOutletStatus[] = [];
    const mountRemote: MountRemote = (options) => {
      if (options.app.appId === "overview") {
        publishPath(options.props);
        return {
          ready: overviewReady.promise,
          update: vi.fn(async () => undefined),
          unmount: vi.fn(async () => options.props.clearRemoteContent?.())
        };
      }
      return bridgedHandle(options);
    };

    const { container } = renderOutlet("/overview", mountRemote, (status) => {
      statuses.push(status);
    });
    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="overview"]')).toHaveAttribute(
        "data-remote-state",
        "loading"
      );
    });

    navigateTo("/tasks");
    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="tasks"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });

    act(() => overviewReady.resolve());

    await waitFor(() => {
      expect(container.querySelector('[data-remote-app="tasks"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
      expect(screen.getByTestId("remote-page")).toHaveAttribute(
        "data-pathname",
        "/tasks"
      );
    });
    expect(
      statuses.some((status) => status.appId === "overview" && status.state === "ready")
    ).toBe(false);
  });

  it("clears bridged host content when the outlet unmounts", async () => {
    const clearRemoteContent = vi.fn();
    const mountRemote = vi.fn<MountRemote>((options) => {
      const props = {
        ...options.props,
        clearRemoteContent
      };
      publishPath(props);
      return {
        ready: Promise.resolve(),
        update: vi.fn(async (nextProps) => publishPath({ ...nextProps, clearRemoteContent })),
        unmount: vi.fn(async () => clearRemoteContent())
      };
    });

    const view = renderOutlet("/overview", mountRemote);
    await waitFor(() => {
      expect(view.container.querySelector('[data-remote-app="overview"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });
    view.unmount();

    await waitFor(() => expect(clearRemoteContent).toHaveBeenCalled());
  });
});
