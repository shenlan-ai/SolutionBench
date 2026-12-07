import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { useRunEvents } from "./useRunEvents";
import { setAPICredential } from "./transport";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  setAPICredential("");
});

function wrapperFor(client: QueryClient) {
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

function streamResponse() {
  let stream!: ReadableStreamDefaultController<Uint8Array>;
  const response = new Response(
    new ReadableStream<Uint8Array>({
      start(controller) {
        stream = controller;
      }
    })
  );
  return { response, stream: () => stream };
}

it("refreshes completed evidence once and stops reconnecting with the shared credential", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidated = vi.spyOn(client, "invalidateQueries");
  const stream = streamResponse();
  const fetch = vi.fn().mockResolvedValue(stream.response);
  vi.stubGlobal("fetch", fetch);
  setAPICredential("ephemeral-test-credential");
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: wrapperFor(client) });
  await waitFor(() => expect(hook.result.current.connected).toBe(true));
  await act(async () => {
    stream.stream().enqueue(new TextEncoder().encode('id: 3\ndata: {"id":3,"status":"succeeded","type":"run.succeeded"}\n\n'));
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
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: wrapperFor(client) });
  await waitFor(() => expect(hook.result.current.error).not.toBe(""));
  expect(fetch).toHaveBeenCalledTimes(1);
  hook.unmount();
  client.clear();
});

it("aborts the event stream request when unmounted", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let signal: AbortSignal | undefined;
  const fetch = vi.fn().mockImplementation((_input: RequestInfo | URL, init?: RequestInit) => {
    signal = init?.signal ?? undefined;
    return new Promise<Response>(() => {});
  });
  vi.stubGlobal("fetch", fetch);
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: wrapperFor(client) });
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  act(() => hook.unmount());
  expect(signal?.aborted).toBe(true);
  client.clear();
});

it("clears a pending reconnect timer when unmounted", async () => {
  vi.useFakeTimers();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const fetch = vi.fn().mockResolvedValue(new Response(null, { status: 500 }));
  vi.stubGlobal("fetch", fetch);
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: wrapperFor(client) });

  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(1);

  act(() => hook.unmount());
  expect(vi.getTimerCount()).toBe(0);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5_000);
  });
  expect(fetch).toHaveBeenCalledTimes(1);
  client.clear();
});

it("ignores a late SSE event after unmount", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidated = vi.spyOn(client, "invalidateQueries");
  const stream = streamResponse();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(stream.response));
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: wrapperFor(client) });
  await waitFor(() => expect(hook.result.current.connected).toBe(true));

  act(() => hook.unmount());
  await act(async () => {
    stream.stream().enqueue(new TextEncoder().encode('id: 4\ndata: {"id":4,"status":"running","type":"run.running"}\n\n'));
    await Promise.resolve();
  });

  expect(invalidated).not.toHaveBeenCalled();
  expect(hook.result.current.events).toEqual([]);
  client.clear();
});

it("does not update public state for a terminal event after unmount", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const invalidated = vi.spyOn(client, "invalidateQueries");
  const stream = streamResponse();
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(stream.response));
  const hook = renderHook(() => useRunEvents("run-1"), { wrapper: wrapperFor(client) });
  await waitFor(() => expect(hook.result.current.connected).toBe(true));

  act(() => hook.unmount());
  await act(async () => {
    stream.stream().enqueue(new TextEncoder().encode('id: 5\ndata: {"id":5,"status":"succeeded","type":"run.succeeded"}\n\n'));
    await Promise.resolve();
  });

  expect(hook.result.current.events).toEqual([]);
  expect(invalidated).not.toHaveBeenCalled();
  client.clear();
});
