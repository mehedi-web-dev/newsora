import Link from "next/link";
import { getNavigationItems } from "@/lib/i18n/config";
import type { Locale, NavigationItem } from "@/types/news";

interface MainNavigationProps {
  locale: Locale;
  navItems?: NavigationItem[];
}

export function MainNavigation({ locale, navItems }: MainNavigationProps) {
  const resolvedNavItems = navItems ?? getNavigationItems(locale);

  return (
    <nav
      aria-label="Primary categories"
      className="hidden border-t border-border bg-bg lg:block"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ul className="flex items-center gap-1 overflow-x-auto">
          {resolvedNavItems.map((item, index) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className={`inline-flex items-center border-b-2 px-3 py-3 text-sm font-semibold whitespace-nowrap transition-colors ${
                  index === 0
                    ? "border-brand text-brand"
                    : "border-transparent text-ink hover:border-ink hover:text-brand"
                }`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
