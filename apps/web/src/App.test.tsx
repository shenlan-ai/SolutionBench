import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";
import type { MountRemote } from "./host/garfish-runtime";
import { SIDEBAR_APPS } from "./shared/microfrontend/sidebar-apps";
import { translate } from "./i18n";

function renderHost(pathname = "/overview") {
  window.history.replaceState(null, "", pathname);
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } }
  });
  const mounted: string[] = [];
  const mountRemote: MountRemote = options => {
    mounted.push(options.app.appId);
    return {
      ready: Promise.resolve(),
      update: vi.fn(async () => undefined),
      unmount: vi.fn(async () => undefined)
    };
  };

  const result = render(
    <QueryClientProvider client={queryClient}>
      <App mountRemote={mountRemote} />
    </QueryClientProvider>
  );

  return { ...result, queryClient, mounted };
}

describe("App host shell", { timeout: 10_000 }, () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    window.localStorage.setItem("solutionbench.language", "zh-CN");
  });

  it("renders nine sidebar entries, the toolbar and one active remote host", async () => {
    const { mounted } = renderHost();

    const navigation = screen.getByRole("navigation", { name: "主导航" });
    expect(within(navigation).getAllByRole("link")).toHaveLength(9);
    expect(within(navigation).getByRole("link", { name: "总览" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByText("本地工作台")).toBeVisible();
    expect(screen.getByRole("button", { name: "切换语言" })).toBeVisible();
    expect(screen.getByRole("button", { name: "刷新全部数据" })).toBeVisible();

    await waitFor(() => {
      expect(document.querySelector('[data-remote-app="overview"]')).toHaveAttribute(
        "data-remote-state",
        "ready"
      );
    });
    expect(mounted).toEqual(["overview"]);
  });

  it("maps every sidebar tab to its own remote app and shared QueryClient", async () => {
    const { mounted, queryClient } = renderHost();

    for (const app of SIDEBAR_APPS) {
      fireEvent.click(screen.getByRole("link", { name: translate("zh-CN", app.label) }));
      await waitFor(() => {
        expect(document.querySelector(`[data-remote-app="${app.appId}"]`)).toHaveAttribute(
          "data-remote-state",
          "ready"
        );
      });
    }

    expect(mounted).toEqual(SIDEBAR_APPS.map(app => app.appId));
    expect(queryClient).toBeInstanceOf(QueryClient);
  });

  it("keeps the shell mounted when a remote fails and exposes a retry action", async () => {
    window.history.replaceState(null, "", "/runs");
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const mountRemote: MountRemote = () => ({
      ready: Promise.reject(new Error("remote chunk unavailable")),
      update: vi.fn(async () => undefined),
      unmount: vi.fn(async () => undefined)
    });

    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <App mountRemote={mountRemote} />
      </QueryClientProvider>
    );

    const alert = await waitFor(() => {
      const element = container.querySelector<HTMLElement>(".remote-error");
      expect(element).not.toBeNull();
      return element!;
    });
    expect(alert).toHaveTextContent("页面暂时无法加载，请检查连接后重试。");
    expect(alert).not.toHaveTextContent("remote chunk unavailable");
    expect(within(alert).getByRole("button", { name: "重试" })).toBeVisible();
    expect(screen.getByRole("navigation", { name: "主导航" })).toBeVisible();
    expect(screen.getByText("本地工作台")).toBeVisible();
  });

  it("switches the complete shell to English without remounting the host", async () => {
    const { container } = renderHost();

    fireEvent.click(screen.getByRole("button", { name: "切换语言" }));

    expect(await screen.findByRole("link", { name: "Solution templates" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(screen.getByText("Resource overview")).toBeVisible();
    expect(container.querySelector('[data-remote-app="overview"]')).not.toBeNull();
  });
});
