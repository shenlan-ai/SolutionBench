import {
  CalendarDate,
  CalendarDateTime,
  Time,
  fromAbsolute,
  toZoned
} from "@internationalized/date";

const DEFAULT_TIME_ZONES = [
  "UTC",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Asia/Singapore",
  "Asia/Kolkata",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Australia/Sydney"
];

export function supportedTimeZones() {
  const supported = (
    Intl as typeof Intl & {
      supportedValuesOf?: (key: "timeZone") => string[];
    }
  ).supportedValuesOf?.("timeZone");
  return supported?.length ? supported : DEFAULT_TIME_ZONES;
}

export function scheduleWallTime(instant: string, timeZone: string) {
  const zoned = fromAbsolute(Date.parse(instant), timeZone);
  return {
    date: new CalendarDate(zoned.year, zoned.month, zoned.day),
    time: new Time(zoned.hour, zoned.minute)
  };
}

export function defaultScheduleWallTime(timeZone: string, now = Date.now()) {
  return scheduleWallTime(new Date(now + 60 * 60 * 1000).toISOString(), timeZone);
}

export function scheduleInstant(date: CalendarDate, time: Time, timeZone: string) {
  const wallTime = new CalendarDateTime(
    date.year,
    date.month,
    date.day,
    time.hour,
    time.minute
  );
  return toZoned(wallTime, timeZone).toDate().toISOString();
}

export function formatInTimeZone(value: string | undefined, timeZone: string, language: string) {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat(language, {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date(value));
  } catch {
    return "—";
  }
}
