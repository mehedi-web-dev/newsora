import Link from "next/link";
import { getTrendingArticles } from "@/data/news";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";

interface TrendingNewsProps {
  locale: Locale;
}

export function TrendingNews({ locale }: TrendingNewsProps) {
  const dict = getDictionary(locale);
  const trending = getTrendingArticles(locale);

  return (
    <aside
      aria-labelledby="trending-heading"
      className="border border-border bg-surface p-5"
    >
      <div className="border-b-2 border-ink pb-3">
        <div className="flex items-center gap-2">
          <span className="inline-block h-4 w-1.5 bg-brand" aria-hidden="true" />
          <h2 id="trending-heading" className="font-serif text-xl font-bold text-ink">
            {dict.sections.trending}
          </h2>
        </div>
        <p className="mt-1 text-xs text-ink-muted">{dict.sections.trendingSubtitle}</p>
      </div>

      <ol className="divide-y divide-border">
        {trending.map((article, index) => (
          <li key={article.id} className="py-3.5 first:pt-4 last:pb-0">
            <Link
              href={`/${locale}/news/${article.slug}`}
              className="group flex items-start gap-3.5"
            >
              <span className="font-serif text-2xl leading-none font-bold text-brand tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <span className="mb-1 block text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
                  {dict.nav[article.category]}
                </span>
                <h3 className="text-sm leading-snug font-bold text-ink transition-colors group-hover:text-brand">
                  {article.title}
                </h3>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </aside>
  );
}
