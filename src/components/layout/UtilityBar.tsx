import Link from "next/link";
import { GlobeIcon } from "@/components/icons";
import { formatEditorialDate } from "@/lib/date";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";

interface UtilityBarProps {
  locale: Locale;
}

export function UtilityBar({ locale }: UtilityBarProps) {
  const dict = getDictionary(locale);
  const formattedDate = formatEditorialDate(locale);
  const targetLocale = dict.utility.switchToLocale;

  return (
    <div className="border-b border-border bg-surface text-xs text-ink-secondary">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <time dateTime={new Date().toISOString().slice(0, 10)} className="font-medium text-ink">
            {formattedDate}
          </time>
          <span className="hidden text-border-strong sm:inline" aria-hidden="true">
            |
          </span>
          <span className="hidden text-ink-muted sm:inline">
            {dict.brand.editionLabel}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <nav aria-label="Utility links" className="hidden items-center gap-4 md:flex">
            <Link href={`/${locale}#newsletter`} className="transition-colors hover:text-brand">
              {dict.utility.newsletter}
            </Link>
            <Link href={`/${locale}#footer`} className="transition-colors hover:text-brand">
              {dict.utility.epaper}
            </Link>
            <Link href={`/${locale}#footer`} className="transition-colors hover:text-brand">
              {dict.utility.about}
            </Link>
          </nav>

          <div className="hidden items-center gap-2.5 text-ink-muted sm:flex" aria-label="Social media">
            <a
              href="#footer"
              aria-label="X (Twitter)"
              className="font-mono text-[11px] font-semibold transition-colors hover:text-ink"
            >
              X
            </a>
            <a
              href="#footer"
              aria-label="Facebook"
              className="font-mono text-[11px] font-semibold transition-colors hover:text-ink"
            >
              FB
            </a>
            <a
              href="#footer"
              aria-label="YouTube"
              className="font-mono text-[11px] font-semibold transition-colors hover:text-ink"
            >
              YT
            </a>
          </div>

          <Link
            href={`/${targetLocale}`}
            hrefLang={targetLocale}
            className="inline-flex min-h-[28px] items-center gap-1.5 border border-border-strong bg-bg px-2.5 py-0.5 font-medium text-ink transition-colors hover:border-brand hover:text-brand"
          >
            <GlobeIcon className="h-3.5 w-3.5 text-brand" />
            <span>{dict.utility.switchToLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
