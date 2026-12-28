import type { Locale } from "@/types/news";

export function formatEditorialDate(locale: Locale, date = new Date()): string {
  const formatter = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Dhaka",
  });

  return formatter.format(date);
}
