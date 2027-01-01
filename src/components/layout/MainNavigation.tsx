"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useActiveCategory } from "@/components/layout/ActiveCategoryContext";
import { getNavigationItems } from "@/lib/i18n/config";
import { isNavItemActive } from "@/lib/navigation/active-nav";
import type { Locale, NavigationItem } from "@/types/news";

interface MainNavigationProps {
  locale: Locale;
  navItems?: NavigationItem[];
}

export function MainNavigation({ locale, navItems }: MainNavigationProps) {
  const pathname = usePathname() ?? "";
  const { activeCategorySlug } = useActiveCategory();
  const resolvedNavItems = navItems ?? getNavigationItems(locale);

  return (
    <nav
      aria-label="Primary categories"
      className="hidden border-t border-border bg-bg lg:block"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ul className="flex items-center gap-1 overflow-x-auto">
          {resolvedNavItems.map((item) => {
            const active = isNavItemActive(
              item,
              pathname,
              locale,
              activeCategorySlug,
            );
            return (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center border-b-2 px-3 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "border-brand text-brand"
                      : "border-transparent text-ink hover:border-ink hover:text-brand"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
