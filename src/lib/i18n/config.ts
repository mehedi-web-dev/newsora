import type { CategorySlug, Locale, NavigationItem } from "@/types/news";
import { getDictionary } from "./dictionaries";

export const locales: readonly Locale[] = ["bn", "en"] as const;

export const defaultLocale: Locale = "bn";

export function isValidLocale(value: string): value is Locale {
  return value === "bn" || value === "en";
}

export const categoryOrder: readonly CategorySlug[] = [
  "national",
  "international",
  "politics",
  "business",
  "technology",
  "sports",
  "entertainment",
  "lifestyle",
] as const;

export function getNavigationItems(locale: Locale): NavigationItem[] {
  const dict = getDictionary(locale);

  return [
    { key: "home", label: dict.nav.home, href: `/${locale}` },
    ...categoryOrder.map((category) => ({
      key: category,
      label: dict.nav[category],
      href: `/${locale}/category/${category}`,
    })),
  ];
}
