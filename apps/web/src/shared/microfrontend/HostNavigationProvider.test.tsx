import { SlProvider } from "@shenlan/ui";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  HOST_LOCATION_EVENT,
  HostDraftGuard,
  HostLink,
  HostNavigationProvider,
  useHostNavigation
} from "./HostNavigationProvider";

function Probe() {
  const { pathname, navigate } = useHostNavigation();
  return (
    <div>
      <output aria-label="pathname">{pathname}</output>
      <button type="button" onClick={() => navigate("/tasks")}>Tasks</button>
      <button type="button" onClick={() => navigate("/datasets")}>Datasets</button>
      <HostLink to="/solution-templates/$templateId" params={{ templateId: "one" }}>
        Template
      </HostLink>
    </div>
  );
}

function DraftProbe({ save }: { save?: () => Promise<void> }) {
  const { pathname, navigate, setDraftGuard } = useHostNavigation();
  return (
    <div>
      <output aria-label="draft-pathname">{pathname}</output>
      <button
        type="button"
        onClick={() => setDraftGuard({ dirty: true, resourceName: "Task A", save })}
      >
        Mark dirty
      </button>
      <button type="button" onClick={() => navigate("/datasets")}>Leave</button>
    </div>
  );
}

function renderDraftHarness(save?: () => Promise<void>) {
  return render(
    <SlProvider surface="workbench" locale="zh-CN">
      <HostNavigationProvider>
        <DraftProbe save={save} />
        <HostDraftGuard />
      </HostNavigationProvider>
    </SlProvider>
  );
}

describe("HostNavigationProvider", () => {
  beforeEach(() => {
    window.history.replaceState(null, "", "/overview");
  });

  it("uses pushState and one location event for cross-tab navigation", () => {
    render(
      <HostNavigationProvider>
        <Probe />
      </HostNavigationProvider>
    );

    fireEvent.click(screen.getByRole("button", { name: "Tasks" }));
    expect(window.location.pathname).toBe("/tasks");
    expect(screen.getByLabelText("pathname")).toHaveTextContent("/tasks");

    fireEvent.click(screen.getByRole("button", { name: "Datasets" }));
    expect(window.location.pathname).toBe("/datasets");
    expect(screen.getByLabelText("pathname")).toHaveTextContent("/datasets");
  });

  it("follows popstate without creating a second history", () => {
    const pushState = vi.spyOn(window.history, "pushState");
    render(
      <HostNavigationProvider>
        <Probe />
      </HostNavigationProvider>
    );

    act(() => {
      window.history.pushState(null, "", "/runs");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    expect(screen.getByLabelText("pathname")).toHaveTextContent("/runs");
    expect(pushState).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe("/runs");
    pushState.mockRestore();
  });

  it("intercepts browser back while dirty and preserves the full destination", async () => {
    window.history.replaceState(null, "", "/overview?source=current#draft");
    renderDraftHarness();
    fireEvent.click(screen.getByRole("button", { name: "Mark dirty" }));

    act(() => {
      window.history.pushState(null, "", "/datasets?source=history#results");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });

    const confirmation = await screen.findByRole("alertdialog", { name: "有未保存的修改" });
    expect(window.location.pathname + window.location.search + window.location.hash).toBe(
      "/overview?source=current#draft"
    );
    fireEvent.click(screen.getByRole("button", { name: "继续编辑" }));
    await waitFor(() => expect(confirmation).toHaveAttribute("data-state", "closed"));

    fireEvent.click(screen.getByRole("button", { name: "Mark dirty" }));
    act(() => {
      window.history.pushState(null, "", "/datasets?source=history#results");
      window.dispatchEvent(new PopStateEvent("popstate"));
    });
    fireEvent.click(await screen.findByRole("button", { name: "放弃修改" }));

    await waitFor(() => {
      expect(window.location.pathname + window.location.search + window.location.hash).toBe(
        "/datasets?source=history#results"
      );
    });
  });
  it("renders links through the host navigation adapter", () => {
    render(
      <HostNavigationProvider>
        <Probe />
      </HostNavigationProvider>
    );

    const link = screen.getByRole("link", { name: "Template" });
    expect(link).toHaveAttribute("href", "/solution-templates/one");
    fireEvent.click(link);
    expect(window.location.pathname).toBe("/solution-templates/one");
  });

  it("redirects an unknown entry route to overview", () => {
    window.history.replaceState(null, "", "/not-owned");
    render(
      <HostNavigationProvider>
        <Probe />
      </HostNavigationProvider>
    );
    expect(window.location.pathname).toBe("/overview");
    expect(screen.getByLabelText("pathname")).toHaveTextContent("/overview");
  });

  it("dispatches the shared location event on navigation", () => {
    const listener = vi.fn();
    window.addEventListener(HOST_LOCATION_EVENT, listener);
    render(
      <HostNavigationProvider>
        <Probe />
      </HostNavigationProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: "Tasks" }));
    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(HOST_LOCATION_EVENT, listener);
  });

  it("keeps the current route when the user continues editing", async () => {
    renderDraftHarness();
    fireEvent.click(screen.getByRole("button", { name: "Mark dirty" }));
    fireEvent.click(screen.getByRole("button", { name: "Leave" }));

    expect(await screen.findByText("有未保存的修改")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "继续编辑" }));

    await waitFor(() => expect(screen.queryByText("有未保存的修改")).not.toBeInTheDocument());
    expect(window.location.pathname).toBe("/overview");
    expect(screen.getByLabelText("draft-pathname")).toHaveTextContent("/overview");
  });

  it("discards the draft and continues to the pending destination", async () => {
    renderDraftHarness();
    fireEvent.click(screen.getByRole("button", { name: "Mark dirty" }));
    fireEvent.click(screen.getByRole("button", { name: "Leave" }));
    fireEvent.click(await screen.findByRole("button", { name: "放弃修改" }));

    await waitFor(() => expect(window.location.pathname).toBe("/datasets"));
    expect(screen.getByLabelText("draft-pathname")).toHaveTextContent("/datasets");
  });

  it("saves the draft before continuing to the pending destination", async () => {
    const save = vi.fn(async () => undefined);
    renderDraftHarness(save);
    fireEvent.click(screen.getByRole("button", { name: "Mark dirty" }));
    fireEvent.click(screen.getByRole("button", { name: "Leave" }));
    fireEvent.click(await screen.findByRole("button", { name: "保存并离开" }));

    await waitFor(() => expect(window.location.pathname).toBe("/datasets"));
    expect(save).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText("draft-pathname")).toHaveTextContent("/datasets");
  });

  it("keeps the current route and dialog when saving fails", async () => {
    const save = vi.fn(async () => {
      throw new Error("save failed");
    });
    renderDraftHarness(save);
    fireEvent.click(screen.getByRole("button", { name: "Mark dirty" }));
    fireEvent.click(screen.getByRole("button", { name: "Leave" }));
    fireEvent.click(await screen.findByRole("button", { name: "保存并离开" }));

    expect(await screen.findByText("save failed")).toBeVisible();
    expect(window.location.pathname).toBe("/overview");
    expect(screen.getByText("有未保存的修改")).toBeVisible();
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("registers and removes beforeunload protection while dirty", async () => {
    const addEventListener = vi.spyOn(window, "addEventListener");
    const removeEventListener = vi.spyOn(window, "removeEventListener");
    const { unmount } = renderDraftHarness();

    fireEvent.click(screen.getByRole("button", { name: "Mark dirty" }));
    await waitFor(() => {
      expect(
        addEventListener.mock.calls.some(([type]) => type === "beforeunload")
      ).toBe(true);
    });

    const beforeUnload = new Event("beforeunload", { cancelable: true });
    window.dispatchEvent(beforeUnload);
    expect(beforeUnload.defaultPrevented).toBe(true);

    unmount();
    expect(
      removeEventListener.mock.calls.some(([type]) => type === "beforeunload")
    ).toBe(true);
    addEventListener.mockRestore();
    removeEventListener.mockRestore();
  });
});
