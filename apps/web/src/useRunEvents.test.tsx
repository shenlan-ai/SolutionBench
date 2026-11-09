import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useRunEvents } from "./useRunEvents";
import { setAPICredential } from "./transport";

afterEach(() => { vi.unstubAllGlobals(); setAPICredential(""); });

it("refreshes completed evidence once and stops reconnecting with the shared credential", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidated = vi.spyOn(client, "invalidateQueries");
  let stream!: ReadableStreamDefaultController<Uint8Array>;
  const fetch = vi.fn().mockResolvedValue(new Response(new ReadableStream<Uint8Array>({ start(controller) { stream = controller; } })));
  vi.stubGlobal("fetch", fetch);
  setAPICredential("ephemeral-test-credential");
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
  await waitFor(() => expect(hook.result.current.connected).toBe(true));
  await act(async () => {
    stream.enqueue(new TextEncoder().encode('id: 3\ndata: {"id":3,"status":"succeeded","type":"run.succeeded"}\n\n'));
  });
  await waitFor(() => expect(hook.result.current.connected).toBe(false));
  const keys = invalidated.mock.calls.map(([options]) => options?.queryKey);
  for (const key of [["run", "run-1"], ["run-results", "run-1"], ["reviews", "run-1"], ["review-items"], ["execution-decision"]]) expect(keys).toContainEqual(key);
  expect(hook.result.current.events).toHaveLength(1);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[0][1].headers.get("Authorization")).toBe("Bearer ephemeral-test-credential");
  hook.unmount();
  client.clear();
});

it.each([401, 403])("shows permanent stream rejection for HTTP %i without reconnecting", async (status) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status }));
  vi.stubGlobal("fetch", fetch);
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
  await waitFor(() => expect(hook.result.current.error).not.toBe("") );
  expect(fetch).toHaveBeenCalledTimes(1);
  hook.unmount();
  client.clear();
});
