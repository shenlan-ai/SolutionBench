import type { Run } from "./types";
import { getLanguage } from "./i18n";

export function executionSuccessRate(value?: number | null) {
  return value == null ? "—" : new Intl.NumberFormat(getLanguage(), { style: "percent", maximumFractionDigits: 1 }).format(value);
}

export function executionDuration(value?: number | null) {
  if (value == null || !Number.isFinite(value) || value < 0) return "—";
  const seconds = value >= 1000;
  const formatted = new Intl.NumberFormat(getLanguage(), { maximumFractionDigits: seconds ? 2 : 1 }).format(seconds ? value / 1000 : value);
  return `${formatted} ${seconds ? "s" : "ms"}`;
}

export function runDuration(run: Run) {
  return executionDuration(run.started_at && run.completed_at ? Date.parse(run.completed_at) - Date.parse(run.started_at) : null);
}
