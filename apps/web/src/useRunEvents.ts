import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "./transport";
import { consumeSSE } from "./sse";
import type { RunEvent } from "./types";

export function useRunEvents(runId?: string) {
  const [events, setEvents] = useState<RunEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState("");
  const queryClient = useQueryClient();
  useEffect(() => {
    setEvents([]);
    setConnected(false);
    setError("");
    if (!runId) return;
    let cursor = 0;
    let terminal = false;
    let retry = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    const isActive = () => !controller.signal.aborted;
    const connect = async () => {
      if (!isActive() || terminal) return;
      try {
        const response = await apiFetch(`/api/v1/runs/${encodeURIComponent(runId)}/events`, {
          signal: controller.signal,
          headers: { Accept: "text/event-stream", ...(cursor ? { "Last-Event-ID": String(cursor) } : {}) }
        });
        if (!isActive()) return;
        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            terminal = true;
            setError(response.status === 401 ? "实时事件连接需要有效凭据。" : "实时事件连接被网络信任边界拒绝。");
            return;
          }
          throw new Error("Event stream unavailable");
        }
        if (!response.body) throw new Error("Event stream unavailable");
        setConnected(true);
        await consumeSSE(response.body, (event) => {
          if (!isActive()) return false;
          let parsed: RunEvent;
          try { parsed = JSON.parse(event.data) as RunEvent; } catch { return; }
          if (!Number.isFinite(parsed.id) || parsed.id <= cursor) return;
          retry = 0;
          cursor = parsed.id;
          setEvents((current) => [...current, parsed].slice(-200));
          if (["succeeded", "failed", "cancelled"].includes(parsed.status)) {
            terminal = true;
            for (const key of [["run", runId], ["runs"], ["run-results", runId], ["results", runId], ["reviews", runId], ["review-items"], ["plan-executions"], ["plan-matrix"], ["execution-decision"]]) {
              void queryClient.invalidateQueries({ queryKey: key });
            }
            return false;
          }
        });
      } catch {
        // Abort cancels reconnect; transient failures use bounded exponential backoff.
      } finally {
        if (isActive()) setConnected(false);
        if (isActive() && !terminal) {
          timer = setTimeout(() => {
            timer = undefined;
            void connect();
          }, Math.min(30_000, 1000 * 2 ** retry++));
        }
      }
    };
    void connect();
    return () => {
      controller.abort();
      if (timer) clearTimeout(timer);
    };
  }, [runId, queryClient]);
  return { events, connected, error };
}
