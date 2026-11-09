function stableDraftValue(value: unknown): unknown {
  if (typeof value === "string") {
    try { return stableDraftValue(JSON.parse(value)); } catch { return value; }
  }
  if (Array.isArray(value)) return value.map(stableDraftValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).sort(([a], [b]) => a.localeCompare(b)).map(([key, entry]) => [key, stableDraftValue(entry)]));
  }
  return value;
}

export function editorDraftSnapshot(value: unknown): string {
  return JSON.stringify(stableDraftValue(value));
}
