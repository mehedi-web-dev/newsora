import type { Locale, NavigationItem } from "@/types/news";

export function normalizePathname(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

export function isNavItemActive(
  item: NavigationItem,
  pathname: string,
  locale: Locale,
  activeCategorySlug?: string | null,
): boolean {
  const current = normalizePathname(pathname);
  const target = normalizePathname(item.href);

  if (item.key === "home") {
    return current === `/${locale}`;
  }

  if (current === target || current.startsWith(`${target}/`)) {
    return true;
  }

  if (activeCategorySlug && current.startsWith(`/${locale}/news/`)) {
    const normalizedActive = activeCategorySlug.toLowerCase();
    const itemSlug = target.split("/").pop()?.toLowerCase();
    return (
      itemSlug === normalizedActive ||
      item.key.toLowerCase() === normalizedActive
    );
  }

  return false;
}
