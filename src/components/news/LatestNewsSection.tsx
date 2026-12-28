import { getLatestArticles } from "@/data/news";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface LatestNewsSectionProps {
  locale: Locale;
}

export function LatestNewsSection({ locale }: LatestNewsSectionProps) {
  const dict = getDictionary(locale);
  const articles = getLatestArticles(locale, 6);

  return (
    <section aria-labelledby="latest-heading" className="border-t border-border py-8">
      <SectionHeading id="latest-heading" title={dict.sections.latest} />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} locale={locale} />
        ))}
      </div>
    </section>
  );
}
