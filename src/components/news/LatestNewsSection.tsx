import { newsProvider } from "@/lib/data-access/news-provider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface LatestNewsSectionProps {
  locale: Locale;
}

export async function LatestNewsSection({ locale }: LatestNewsSectionProps) {
  const dict = getDictionary(locale);
  const articles = await newsProvider.getLatest(locale, 6);

  return (
    <section aria-labelledby="latest-heading">
      <SectionHeading id="latest-heading" title={dict.sections.latest} />

      {articles.length === 0 ? (
        <p className="border border-border bg-surface p-6 text-sm text-ink-secondary">
          {dict.categoryPage.emptyDescription}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-7 sm:grid-cols-2">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} locale={locale} />
          ))}
        </div>
      )}
    </section>
  );
}
