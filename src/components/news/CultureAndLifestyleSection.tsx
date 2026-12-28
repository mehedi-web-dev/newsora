import { getArticlesByCategory } from "@/data/news";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface CultureAndLifestyleSectionProps {
  locale: Locale;
}

export function CultureAndLifestyleSection({
  locale,
}: CultureAndLifestyleSectionProps) {
  const dict = getDictionary(locale);
  const entertainmentItems = getArticlesByCategory(locale, "entertainment");
  const lifestyleItems = getArticlesByCategory(locale, "lifestyle");

  return (
    <section
      aria-label={`${dict.nav.entertainment} & ${dict.nav.lifestyle}`}
      className="border-t border-border py-8"
    >
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        <div
          id="entertainment"
          className="scroll-mt-32 md:border-r md:border-border md:pr-8"
        >
          <SectionHeading
            title={dict.nav.entertainment}
            viewAllLabel={dict.sections.viewAll}
            viewAllHref={`/${locale}/category/entertainment`}
          />
          {entertainmentItems[0] && (
            <div className="mb-4">
              <NewsCard article={entertainmentItems[0]} locale={locale} />
            </div>
          )}
          {entertainmentItems.slice(1, 2).map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              locale={locale}
              variant="horizontal"
            />
          ))}
        </div>

        <div id="lifestyle" className="scroll-mt-32">
          <SectionHeading
            title={dict.nav.lifestyle}
            viewAllLabel={dict.sections.viewAll}
            viewAllHref={`/${locale}/category/lifestyle`}
          />
          {lifestyleItems[0] && (
            <div className="mb-4">
              <NewsCard article={lifestyleItems[0]} locale={locale} />
            </div>
          )}
          {lifestyleItems.slice(1, 2).map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              locale={locale}
              variant="horizontal"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
