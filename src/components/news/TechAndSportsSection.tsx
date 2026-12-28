import { getArticlesByCategory } from "@/data/news";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface TechAndSportsSectionProps {
  locale: Locale;
}

export function TechAndSportsSection({ locale }: TechAndSportsSectionProps) {
  const dict = getDictionary(locale);
  const techItems = getArticlesByCategory(locale, "technology");
  const sportsItems = getArticlesByCategory(locale, "sports");

  return (
    <section
      aria-label={`${dict.sections.technology} & ${dict.sections.sports}`}
      className="border-t border-border py-8"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div id="technology" className="scroll-mt-32">
          <SectionHeading
            title={dict.sections.technology}
            viewAllLabel={dict.sections.viewAll}
            viewAllHref={`/${locale}#technology`}
          />
          {techItems[0] && (
            <div className="mb-4">
              <NewsCard article={techItems[0]} locale={locale} />
            </div>
          )}
          <div className="flex flex-col">
            {techItems.slice(1, 3).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                locale={locale}
                variant="horizontal"
              />
            ))}
          </div>
        </div>

        <div id="sports" className="scroll-mt-32">
          <SectionHeading
            title={dict.sections.sports}
            viewAllLabel={dict.sections.viewAll}
            viewAllHref={`/${locale}#sports`}
          />
          {sportsItems[0] && (
            <div className="mb-4">
              <NewsCard article={sportsItems[0]} locale={locale} />
            </div>
          )}
          <div className="flex flex-col">
            {sportsItems.slice(1, 3).map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                locale={locale}
                variant="horizontal"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
