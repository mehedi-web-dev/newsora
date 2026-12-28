import Link from "next/link";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import type { Locale, NewsArticle } from "@/types/news";

interface ArticleNavigationProps {
  locale: Locale;
  previous?: NewsArticle;
  next?: NewsArticle;
  previousLabel: string;
  nextLabel: string;
}

export function ArticleNavigation({
  locale,
  previous,
  next,
  previousLabel,
  nextLabel,
}: ArticleNavigationProps) {
  if (!previous && !next) {
    return null;
  }

  return (
    <nav
      aria-label="Article navigation"
      className="mt-10 grid grid-cols-1 gap-4 border-y border-border py-6 sm:grid-cols-2"
    >
      <div>
        {previous && (
          <Link
            href={`/${locale}/news/${previous.slug}`}
            className="group block border border-border p-4 transition-colors hover:border-brand"
          >
            <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              <ArrowLeftIcon className="h-3.5 w-3.5 text-brand" />
              {previousLabel}
            </span>
            <p className="mt-1.5 font-serif text-base leading-snug font-bold text-ink transition-colors group-hover:text-brand">
              {previous.title}
            </p>
          </Link>
        )}
      </div>

      <div>
        {next && (
          <Link
            href={`/${locale}/news/${next.slug}`}
            className="group block border border-border p-4 text-left transition-colors hover:border-brand sm:text-right"
          >
            <span className="inline-flex items-center gap-1 text-[11px] font-bold tracking-wider text-ink-muted uppercase">
              {nextLabel}
              <ArrowRightIcon className="h-3.5 w-3.5 text-brand" />
            </span>
            <p className="mt-1.5 font-serif text-base leading-snug font-bold text-ink transition-colors group-hover:text-brand">
              {next.title}
            </p>
          </Link>
        )}
      </div>
    </nav>
  );
}
