import Link from "next/link";
import { newsProvider } from "@/lib/data-access/news-provider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, NavigationItem } from "@/types/news";
import { BreakingNewsBar } from "./BreakingNewsBar";
import { MainNavigation } from "./MainNavigation";
import { MobileNavigation } from "./MobileNavigation";
import { UtilityBar } from "./UtilityBar";

interface SiteHeaderProps {
  locale: Locale;
  navItems?: NavigationItem[];
}

export async function SiteHeader({ locale, navItems }: SiteHeaderProps) {
  const dict = getDictionary(locale);
  const [resolvedNavItems, breakingItems] = await Promise.all([
    navItems ? Promise.resolve(navItems) : newsProvider.getNavigationItems(locale),
    newsProvider.getBreaking(locale),
  ]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <UtilityBar locale={locale} />

      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex flex-col">
          <Link
            href={`/${locale}`}
            className="inline-flex items-baseline gap-2 focus-visible:outline-2"
          >
            <span className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {dict.brand.name}
            </span>
            <span className="h-2 w-2 bg-brand" aria-hidden="true" />
          </Link>
          <p className="mt-0.5 text-[11px] font-medium tracking-wide text-ink-muted">
            {dict.brand.tagline}
          </p>
        </div>

        <MobileNavigation
          locale={locale}
          navItems={resolvedNavItems}
          switchToLabel={dict.utility.switchToLabel}
          switchToLocale={dict.utility.switchToLocale}
          searchLabel={dict.utility.searchLabel}
          searchPlaceholder={dict.utility.searchPlaceholder}
          openMenuLabel={dict.utility.openMenu}
          closeMenuLabel={dict.utility.closeMenu}
        />
      </div>

      <MainNavigation locale={locale} navItems={resolvedNavItems} />
      <BreakingNewsBar locale={locale} items={breakingItems} />
    </header>
  );
}
