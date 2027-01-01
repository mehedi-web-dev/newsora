import Link from "next/link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, NewsArticle } from "@/types/news";

interface BreakingNewsBarProps {
  locale: Locale;
  items: NewsArticle[];
}

export function BreakingNewsBar({ locale, items }: BreakingNewsBarProps) {
  const dict = getDictionary(locale);

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      className="border-b border-border bg-surface"
      aria-label={dict.breaking.label}
    >
      <div className="mx-auto flex max-w-7xl items-stretch px-4 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center border-r border-border-strong bg-brand px-3 py-2 text-[11px] font-bold tracking-wider text-white uppercase sm:px-4">
          <span
            className="mr-2 inline-block h-2 w-2 rounded-full bg-white"
            aria-hidden="true"
          />
          <span>{dict.breaking.label}</span>
        </div>

        <div className="newsora-marquee relative flex min-w-0 flex-1 items-center overflow-hidden bg-bg/60 py-2">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 bg-gradient-to-r from-surface to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-4 bg-gradient-to-l from-surface to-transparent"
          />

          <div className="animate-newsora-ticker flex w-max items-center">
            <ul
              aria-label={dict.breaking.label}
              className="newsora-marquee-track flex min-w-full shrink-0 items-center gap-8 pr-8 pl-4 whitespace-nowrap"
            >
              {items.map((item) => (
                <li key={item.id} className="inline-flex items-center">
                  <Link
                    href={`/${locale}/news/${item.slug}`}
                    className="inline-flex items-center gap-2.5 text-xs font-semibold text-ink transition-colors hover:text-brand focus-visible:text-brand sm:text-sm"
                  >
                    <span
                      className="h-1.5 w-1.5 shrink-0 bg-brand"
                      aria-hidden="true"
                    />
                    <span>{item.title}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div
              aria-hidden="true"
              className="newsora-marquee-clone flex min-w-full shrink-0 items-center gap-8 pr-8 pl-4 whitespace-nowrap"
            >
              {items.map((item) => (
                <Link
                  key={`clone-${item.id}`}
                  href={`/${locale}/news/${item.slug}`}
                  tabIndex={-1}
                  className="inline-flex items-center gap-2.5 text-xs font-semibold text-ink transition-colors hover:text-brand sm:text-sm"
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 bg-brand"
                    aria-hidden="true"
                  />
                  <span>{item.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
