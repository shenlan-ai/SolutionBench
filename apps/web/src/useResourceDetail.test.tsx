import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { useResourceDetail } from "./useResourceDetail";

const clients: QueryClient[] = [];

afterEach(() => {
  for (const client of clients.splice(0)) client.clear();
});

function renderResourceDetail<T extends { id: string }>(
  id: string,
  items: T[],
  load: (id: string) => Promise<T>,
  onRender?: () => void
) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  clients.push(client);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(
    () => {
      onRender?.();
      return useResourceDetail("dataset", id, items, load);
    },
    { wrapper }
  );
}

it("loads a detail by URL id when the catalog is empty", async () => {
  const load = vi.fn().mockResolvedValue({ id: "dataset-1", name: "Remote detail" });
  const hook = renderResourceDetail("dataset-1", [], load);

  await waitFor(() => expect(load).toHaveBeenCalledWith("dataset-1"));
  await waitFor(() => expect(hook.result.current.status).toBe("ready"));
  expect(hook.result.current.data).toEqual({ id: "dataset-1", name: "Remote detail" });
});

it("rejects a detail response whose identity differs from the URL id", async () => {
  const load = vi.fn().mockResolvedValue({ id: "dataset-2", name: "Wrong detail" });
  const hook = renderResourceDetail("dataset-1", [], load);

  await waitFor(() => expect(hook.result.current.status).toBe("error"));
  expect(hook.result.current.data).toBeUndefined();
});

it("ignores a late detail response after unmount", async () => {
  let resolveLoad!: (value: { id: string; name: string }) => void;
  const load = vi.fn(
    () =>
      new Promise<{ id: string; name: string }>((resolve) => {
        resolveLoad = resolve;
      })
  );
  let renders = 0;
  const hook = renderResourceDetail("dataset-1", [], load, () => {
    renders += 1;
  });

  await waitFor(() => expect(load).toHaveBeenCalledWith("dataset-1"));
  const rendersBeforeUnmount = renders;
  hook.unmount();

  await act(async () => {
    resolveLoad({ id: "dataset-1", name: "Late detail" });
    await Promise.resolve();
  });

  expect(renders).toBe(rendersBeforeUnmount);
  expect(hook.result.current.data).toBeUndefined();
});
