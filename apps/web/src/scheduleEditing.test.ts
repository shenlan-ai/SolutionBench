import { CalendarDate, Time } from "@internationalized/date";
import { describe, expect, it } from "vitest";

import {
  formatInTimeZone,
  scheduleInstant,
  scheduleWallTime,
  supportedTimeZones
} from "./scheduleEditing";

describe("schedule wall-time conversion", () => {
  it("converts a selected Shanghai wall time to an explicit UTC instant", () => {
    const instant = scheduleInstant(
      new CalendarDate(2026, 10, 27),
      new Time(9, 30),
      "Asia/Shanghai"
    );
    expect(instant).toBe("2026-10-27T01:30:00.000Z");
    const wall = scheduleWallTime(instant, "Asia/Shanghai");
    expect([wall.date.year, wall.date.month, wall.date.day]).toEqual([2026, 10, 27]);
    expect([wall.time.hour, wall.time.minute]).toEqual([9, 30]);
  });

  it("formats the next run in the schedule timezone and offers IANA zones", () => {
    expect(formatInTimeZone("2026-10-27T01:30:00Z", "Asia/Shanghai", "en")).toMatch(/10\/27\/2026/);
    expect(supportedTimeZones()).toContain("Asia/Shanghai");
  });
});
