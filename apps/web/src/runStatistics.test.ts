import { describe, expect, it } from "vitest";
import { executionDuration, executionSuccessRate, runDuration } from "./runStatistics";
import type { Run } from "./types";

describe("system execution statistics presentation", () => {
  it("distinguishes unknown from zero and formats units", () => {
    expect(executionSuccessRate(null)).toBe("—");
    expect(executionSuccessRate(0)).toBe("0%");
    expect(executionDuration(undefined)).toBe("—");
    expect(executionDuration(0)).toBe("0 ms");
    expect(executionDuration(1234)).toBe("1.23 s");
  });
  it("measures from start, excludes initial queue, and avoids fake live duration", () => {
    const run = { created_at: "2026-10-23T00:00:00Z", started_at: "2026-10-23T00:00:10Z", completed_at: "2026-10-23T00:00:12Z" } as Run;
    expect(runDuration(run)).toBe("2 s");
    expect(runDuration({ ...run, completed_at: undefined })).toBe("—");
  });
});
