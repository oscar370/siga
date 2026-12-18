import type { DateRange } from "react-day-picker";

export const APP_LOCALE = "es-MX";
export const APP_TIME_ZONE = "America/Mexico_City";

// Mexico City has not observed DST since 2022.
const APP_UTC_OFFSET = "-06:00";

type DayParts = { year: number; month: number; day: number };

const pad = (value: number) => String(value).padStart(2, "0");

function getAppTimeZoneParts(date: Date): DayParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return { year: get("year"), month: get("month"), day: get("day") };
}

function getCalendarDayParts(date: Date): DayParts {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

function toAppTimeZoneIso({ year, month, day }: DayParts, time: string) {
  return new Date(
    `${year}-${pad(month)}-${pad(day)}T${time}${APP_UTC_OFFSET}`
  ).toISOString();
}

export function getCurrentMonthRange(now = new Date()) {
  const { year, month } = getAppTimeZoneParts(now);

  return {
    from: new Date(year, month - 1, 1),
    to: new Date(year, month, 0),
  } satisfies DateRange;
}

export function toAppTimeZoneRange(range: DateRange) {
  const fallback = getCurrentMonthRange();
  const from = range.from ?? fallback.from;
  const to = range.to ?? range.from ?? fallback.to;

  return {
    StartDate: toAppTimeZoneIso(getCalendarDayParts(from), "00:00:00.000"),
    EndDate: toAppTimeZoneIso(getCalendarDayParts(to), "23:59:59.999"),
  };
}

export function formatCalendarDay(date: Date) {
  const { year, month, day } = getCalendarDayParts(date);

  return new Intl.DateTimeFormat(APP_LOCALE, {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "2-digit",
  }).format(Date.UTC(year, month - 1, day));
}
