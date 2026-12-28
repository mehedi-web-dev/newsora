import Link from "next/link";
import { newsProvider } from "@/lib/data-access/news-provider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";

interface TrendingNewsProps {
  locale: Locale;
}

export async function TrendingNews({ locale }: TrendingNewsProps) {
  const dict = getDictionary(locale);
  const trending = await newsProvider.getTrending(locale);

  return (
    <aside
      aria-labelledby="trending-heading"
      className="border border-border border-t-2 border-t-brand bg-surface p-5 sm:p-6"
    >
      <div className="border-b border-border-strong pb-3.5">
        <div className="flex items-center gap-2">
          <span className="inline-block h-4 w-1.5 bg-brand" aria-hidden="true" />
          <h2 id="trending-heading" className="font-serif text-xl font-bold text-ink">
            {dict.sections.trending}
          </h2>
        </div>
        <p className="mt-1 text-xs text-ink-muted">{dict.sections.trendingSubtitle}</p>
      </div>

      {trending.length === 0 ? (
        <p className="pt-4 text-xs text-ink-muted">
          {dict.categoryPage.emptyDescription}
        </p>
      ) : (
        <ol className="divide-y divide-border">
          {trending.map((article, index) => (
            <li key={article.id} className="py-4 first:pt-4 last:pb-0">
              <Link
                href={`/${locale}/news/${article.slug}`}
                className="group flex items-start gap-3.5"
              >
                <span className="font-serif text-2xl leading-none font-bold text-brand tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
                    <span className="tracking-wider text-ink-muted uppercase">
                      {article.categoryLabel || dict.nav[article.category] || article.category}
                    </span>
                    <span className="text-border-strong" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-ink-muted">{article.readTime}</span>
                  </div>
                  <h3 className="text-sm leading-snug font-bold text-ink transition-colors group-hover:text-brand">
                    {article.title}
                  </h3>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
