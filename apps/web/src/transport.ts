const API_BASE = (import.meta.env.VITE_API_BASE ?? "").replace(/\/$/, "");
let credential = "";

// Remote API clients may supply a session credential; the local gateway handles it server-side.
export function setAPICredential(token: string) {
  credential = token;
}

export function apiFetch(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("X-SolutionBench-Client", "web");
  if (credential) headers.set("Authorization", `Bearer ${credential}`);
  return fetch(`${API_BASE}${path}`, { ...init, headers });
}

export async function downloadReport(runId: string, format: "html" | "csv" | "json") {
  const response = await apiFetch(`/api/v1/runs/${encodeURIComponent(runId)}/report?format=${format}`);
  if (!response.ok) throw new Error(`Report download failed (${response.status})`);
  const url = URL.createObjectURL(await response.blob());
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `run-${runId}.${format}`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
