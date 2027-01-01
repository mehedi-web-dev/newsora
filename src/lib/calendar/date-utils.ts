import { toDhakaDateKey } from "@/lib/analytics/date-range";
import { AppError } from "@/lib/security/errors";

const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export interface CalendarDayCell {
  dateKey: string;
  dayOfMonth: number;
  weekday: number; // 0 = Sun .. 6 = Sat
  inCurrentMonth: boolean;
}

export function parseDhakaDateKeyToUtcStart(dateKey: string): Date {
  if (!DATE_KEY_REGEX.test(dateKey)) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "Invalid date format. Expected YYYY-MM-DD.",
    );
  }
  const [y, m, d] = dateKey.split("-").map(Number);
  const utcMidnight = Date.UTC(y, m - 1, d, 0, 0, 0, 0);
  const check = new Date(utcMidnight);
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    throw new AppError(400, "INVALID_DATE_RANGE", "Invalid calendar date.");
  }
  return new Date(utcMidnight - DHAKA_OFFSET_MS);
}

export function validateCalendarDateRange(fromKey: string, toKey: string): {
  fromKey: string;
  toKey: string;
  startUtc: Date;
  endUtc: Date;
} {
  const startUtc = parseDhakaDateKeyToUtcStart(fromKey);
  const endStartUtc = parseDhakaDateKeyToUtcStart(toKey);
  if (startUtc.getTime() > endStartUtc.getTime()) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "Start date ('from') must not be after end date ('to').",
    );
  }
  const days = Math.round((endStartUtc.getTime() - startUtc.getTime()) / DAY_MS) + 1;
  if (days > 93) {
    throw new AppError(
      400,
      "INVALID_DATE_RANGE",
      "Calendar range cannot exceed 93 days.",
    );
  }
  return {
    fromKey,
    toKey,
    startUtc,
    endUtc: new Date(endStartUtc.getTime() + DAY_MS - 1),
  };
}

export function getMonthGrid(anchorDateKey: string): {
  year: number;
  month: number; // 1..12
  label: string;
  fromKey: string;
  toKey: string;
  cells: CalendarDayCell[];
} {
  const anchorStart = parseDhakaDateKeyToUtcStart(anchorDateKey);
  const shifted = new Date(anchorStart.getTime() + DHAKA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;

  const firstOfMonthKey = `${year}-${String(month).padStart(2, "0")}-01`;
  const firstOfMonthStart = parseDhakaDateKeyToUtcStart(firstOfMonthKey);
  const firstWeekday = new Date(firstOfMonthStart.getTime() + DHAKA_OFFSET_MS).getUTCDay();

  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const totalCells = Math.ceil((firstWeekday + daysInMonth) / 7) * 7;
  const gridStart = new Date(firstOfMonthStart.getTime() - firstWeekday * DAY_MS);

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const cellUtc = new Date(gridStart.getTime() + i * DAY_MS);
    const cellShifted = new Date(cellUtc.getTime() + DHAKA_OFFSET_MS);
    const cellMonth = cellShifted.getUTCMonth() + 1;
    cells.push({
      dateKey: toDhakaDateKey(cellUtc),
      dayOfMonth: cellShifted.getUTCDate(),
      weekday: cellShifted.getUTCDay(),
      inCurrentMonth: cellMonth === month,
    });
  }

  const label = new Date(Date.UTC(year, month - 1, 1)).toLocaleString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return {
    year,
    month,
    label,
    fromKey: cells[0].dateKey,
    toKey: cells[cells.length - 1].dateKey,
    cells,
  };
}

export function getWeekGrid(anchorDateKey: string): {
  fromKey: string;
  toKey: string;
  label: string;
  cells: CalendarDayCell[];
} {
  const anchorStart = parseDhakaDateKeyToUtcStart(anchorDateKey);
  const shifted = new Date(anchorStart.getTime() + DHAKA_OFFSET_MS);
  const weekday = shifted.getUTCDay();
  const weekStart = new Date(anchorStart.getTime() - weekday * DAY_MS);

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < 7; i++) {
    const cellUtc = new Date(weekStart.getTime() + i * DAY_MS);
    const cellShifted = new Date(cellUtc.getTime() + DHAKA_OFFSET_MS);
    cells.push({
      dateKey: toDhakaDateKey(cellUtc),
      dayOfMonth: cellShifted.getUTCDate(),
      weekday: cellShifted.getUTCDay(),
      inCurrentMonth: true,
    });
  }

  return {
    fromKey: cells[0].dateKey,
    toKey: cells[6].dateKey,
    label: `${cells[0].dateKey} → ${cells[6].dateKey}`,
    cells,
  };
}

export function shiftDhakaDateKey(dateKey: string, deltaDays: number): string {
  const start = parseDhakaDateKeyToUtcStart(dateKey);
  return toDhakaDateKey(new Date(start.getTime() + deltaDays * DAY_MS));
}

export function shiftDhakaMonth(dateKey: string, deltaMonths: number): string {
  const [y, m] = dateKey.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  const year = target.getUTCFullYear();
  const month = String(target.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

export function dhakaDateTimeLocalToUtcIso(localValue: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/.exec(localValue.trim());
  if (!match) return null;
  const [, datePart, timePart] = match;
  const [hh, mm] = timePart.split(":").map(Number);
  if (hh > 23 || mm > 59) return null;
  const dayStartUtc = parseDhakaDateKeyToUtcStart(datePart);
  const utcMs = dayStartUtc.getTime() + (hh * 60 + mm) * 60 * 1000;
  return new Date(utcMs).toISOString();
}

export function utcIsoToDhakaDateTimeLocal(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const shifted = new Date(date.getTime() + DHAKA_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  const hh = String(shifted.getUTCHours()).padStart(2, "0");
  const mm = String(shifted.getUTCMinutes()).padStart(2, "0");
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

export function formatUtcToDhakaTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const shifted = new Date(date.getTime() + DHAKA_OFFSET_MS);
  const hh = String(shifted.getUTCHours()).padStart(2, "0");
  const mm = String(shifted.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm} BST`;
}
