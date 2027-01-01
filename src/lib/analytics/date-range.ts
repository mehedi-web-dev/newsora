import { AppError } from "@/lib/security/errors";

export type AnalyticsRangePreset = "7d" | "30d" | "90d" | "custom";

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formats a UTC Date into YYYY-MM-DD in Asia/Dhaka (UTC+06:00).
 */
export function toDhakaDateKey(date: Date = new Date()): string {
  const shifted = new Date(date.getTime() + DHAKA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dhakaKeyToUtcStart(dateKey: string): Date {
  if (!DATE_KEY_REGEX.test(dateKey)) {
    throw new AppError(400, "INVALID_DATE_RANGE", "Invalid date format. Expected YYYY-MM-DD.");
  }
  const [y, m, d] = dateKey.split("-").map(Number);
  const utcMidnight = Date.UTC(y, m - 1, d, 0, 0, 0, 0);
  const check = new Date(utcMidnight);
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    throw new AppError(400, "INVALID_DATE_RANGE", "Invalid calendar date provided.");
  }
  return new Date(utcMidnight - DHAKA_OFFSET_MS);
}

export function resolveDhakaDateRange(params: {
  range: AnalyticsRangePreset;
  from?: string;
  to?: string;
  now?: Date;
}): {
  range: AnalyticsRangePreset;
  fromKey: string;
  toKey: string;
  startUtc: Date;
  endUtc: Date;
  todayKey: string;
  dateKeys: string[];
} {
  const now = params.now ?? new Date();
  const todayKey = toDhakaDateKey(now);

  let fromKey: string;
  let toKey: string;

  if (params.range === "custom") {
    if (!params.from || !params.to) {
      throw new AppError(
        400,
        "INVALID_DATE_RANGE",
        "Custom range requires both 'from' and 'to' dates (YYYY-MM-DD).",
      );
    }
    fromKey = params.from;
    toKey = params.to;
  } else {
    const days = params.range === "90d" ? 90 : params.range === "30d" ? 30 : 7;
    const todayStart = dhakaKeyToUtcStart(todayKey);
    const startDate = new Date(todayStart.getTime() - (days - 1) * DAY_MS);
    fromKey = toDhakaDateKey(startDate);
    toKey = todayKey;
  }

  const startUtc = dhakaKeyToUtcStart(fromKey);
  const endStartUtc = dhakaKeyToUtcStart(toKey);
  const endUtc = new Date(endStartUtc.getTime() + DAY_MS - 1);

  if (startUtc.getTime() > endStartUtc.getTime()) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "Start date ('from') must not be after end date ('to').",
    );
  }

  const dayCount = Math.round((endStartUtc.getTime() - startUtc.getTime()) / DAY_MS) + 1;
  if (dayCount > 366) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "Date range cannot exceed 366 days.",
    );
  }

  const dateKeys: string[] = [];
  for (let i = 0; i < dayCount; i++) {
    dateKeys.push(toDhakaDateKey(new Date(startUtc.getTime() + i * DAY_MS)));
  }

  return {
    range: params.range,
    fromKey,
    toKey,
    startUtc,
    endUtc,
    todayKey,
    dateKeys,
  };
}
