import { afterEach, expect, it, vi } from "vitest";
import { api } from "./api";
import { apiFetch, setAPICredential, downloadReport } from "./transport";
import { consumeSSE } from "./sse";

afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); setAPICredential(""); });

it("follows encoded cursors without losing resources", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ items: [{ id: "a" }], next_cursor: "x/+" }))
    .mockResolvedValueOnce(Response.json({ items: [{ id: "b" }] }));
  vi.stubGlobal("fetch", fetch);
  expect((await api.tasks()).items.map((item) => item.id)).toEqual(["a", "b"]);
  expect(fetch.mock.calls[1][0]).toContain("cursor=x%2F%2B");
});

it("rejects a repeated server cursor", async () => {
  vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(Response.json({ items: [], next_cursor: "a" }))));
  await expect(api.tasks()).rejects.toThrow("Repeated pagination cursor");
});

it("uses one session credential for JSON, streams and reports without a URL token", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response("ok"));
  vi.stubGlobal("fetch", fetch);
  setAPICredential("session-test");
  for (const path of ["/api/v1/tasks", "/api/v1/runs/r/events", "/api/v1/runs/r/report?format=csv"]) await apiFetch(path);
  for (const [url, init] of fetch.mock.calls) {
    expect(url).not.toContain("session-test");
    expect(init.headers.get("Authorization")).toBe("Bearer session-test");
  }
});

it("parses chunk-split CRLF and UTF-8, comments and multiline data", async () => {
  const bytes = new TextEncoder().encode(": heartbeat\r\nid: 7\r\nevent: run.progress\r\ndata: 中文\r\ndata: next\r\n\r\n");
  const body = new ReadableStream<Uint8Array>({ start(controller) {
    for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
    controller.close();
  }});
  const events: unknown[] = [];
  await consumeSSE(body, (event) => { events.push(event); });
  expect(events).toEqual([{ id: "7", event: "run.progress", data: "中文\nnext" }]);
});

it("downloads an authenticated Blob and releases its URL", async () => {
  vi.useFakeTimers();
  const createObjectURL=vi.fn().mockReturnValue("blob:report");
  const revokeObjectURL=vi.fn();
  vi.stubGlobal("URL",{createObjectURL,revokeObjectURL});
  const fetch=vi.fn().mockResolvedValue(new Response("report-csv"));
  vi.stubGlobal("fetch",fetch);
  const clicked=vi.spyOn(HTMLAnchorElement.prototype,"click").mockImplementation(function(this: HTMLAnchorElement){expect(this.download).toBe("run-run-1.csv");expect(this.href).toBe("blob:report");});
  setAPICredential("download-test-token");
  await downloadReport("run-1","csv");
  expect(fetch.mock.calls[0][1].headers.get("Authorization")).toBe("Bearer download-test-token");
  expect(clicked).toHaveBeenCalledOnce();
  expect(createObjectURL).toHaveBeenCalledOnce();
  await vi.advanceTimersByTimeAsync(1000);
  expect(revokeObjectURL).toHaveBeenCalledWith("blob:report");
});

it("does not create a download after authentication fails", async()=>{
  vi.stubGlobal("fetch",vi.fn().mockResolvedValue(new Response("denied",{status:401})));
  const clicked=vi.spyOn(HTMLAnchorElement.prototype,"click");
  await expect(downloadReport("run-1","csv")).rejects.toThrow("401");
  expect(clicked).not.toHaveBeenCalled();
});
