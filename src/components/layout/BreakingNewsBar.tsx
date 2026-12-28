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
    <div
      className="border-b border-border bg-surface"
      role="region"
      aria-label={dict.breaking.label}
    >
      <div className="mx-auto flex max-w-7xl items-stretch px-4 sm:px-6 lg:px-8">
        <div className="flex shrink-0 items-center bg-brand px-3 py-2 text-[11px] font-bold tracking-wider text-white uppercase sm:px-4">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-white" aria-hidden="true" />
          <span>{dict.breaking.label}</span>
        </div>

        <div className="relative flex flex-1 items-center overflow-hidden py-2 pl-3 sm:pl-4">
          <div className="animate-newsora-ticker flex w-max items-center gap-8 whitespace-nowrap">
            {[...items, ...items].map((item, idx) => (
              <Link
                key={`${item.id}-${idx}`}
                href={`/${locale}/news/${item.slug}`}
                className="inline-flex items-center gap-2 text-xs font-medium text-ink transition-colors hover:text-brand sm:text-sm"
              >
                <span className="font-semibold text-brand" aria-hidden="true">
                  /
                </span>
                <span>{item.title}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
