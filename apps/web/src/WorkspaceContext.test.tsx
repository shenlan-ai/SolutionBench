import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

const apiMocks = vi.hoisted(() => ({
  tasks: vi.fn(),
  datasets: vi.fn(),
  solutions: vi.fn(),
  plans: vi.fn(),
  runs: vi.fn()
}));

vi.mock("./api", () => ({ api: apiMocks }));

import { useWorkspaceData } from "./WorkspaceContext";

describe("useWorkspaceData", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    apiMocks.tasks.mockResolvedValue({ items: [] });
    apiMocks.datasets.mockResolvedValue({ items: [] });
    apiMocks.solutions.mockResolvedValue({ items: [] });
    apiMocks.plans.mockResolvedValue({ items: [] });
    apiMocks.runs.mockResolvedValue({ items: [] });
  });

  it("only loads resources enabled by the remote scope", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const hook = renderHook(() => useWorkspaceData({ tasks: true }), { wrapper });

    await waitFor(() => expect(apiMocks.tasks).toHaveBeenCalledTimes(1));
    expect(apiMocks.datasets).not.toHaveBeenCalled();
    expect(apiMocks.solutions).not.toHaveBeenCalled();
    expect(apiMocks.plans).not.toHaveBeenCalled();
    expect(apiMocks.runs).not.toHaveBeenCalled();

    hook.unmount();
    client.clear();
  });
});
