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

  const [techLead, ...techRest] = techItems;
  const [sportsLead, ...sportsRest] = sportsItems;

  return (
    <div className="space-y-10 border-t border-border py-8">
      {/* Technology: Tinted editorial showcase with featured-row + 2-col briefs */}
      <section
        id="technology"
        aria-labelledby="technology-heading"
        className="scroll-mt-32 border border-border bg-surface p-5 sm:p-7"
      >
        <SectionHeading
          id="technology-heading"
          title={dict.sections.technology}
          viewAllLabel={dict.sections.viewAll}
          viewAllHref={`/${locale}/category/technology`}
        />

        {techLead && (
          <div className="border-b border-border-strong pb-6">
            <NewsCard article={techLead} locale={locale} variant="featured-row" />
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {techRest.slice(0, 2).map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              locale={locale}
              variant="horizontal"
            />
          ))}
        </div>
      </section>

      {/* Sports: 12-col asymmetric sports desk */}
      <section id="sports" aria-labelledby="sports-heading" className="scroll-mt-32">
        <SectionHeading
          id="sports-heading"
          title={dict.sections.sports}
          viewAllLabel={dict.sections.viewAll}
          viewAllHref={`/${locale}/category/sports`}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 lg:border-r lg:border-border lg:pr-8">
            {sportsLead && <NewsCard article={sportsLead} locale={locale} />}
          </div>

          <div className="flex flex-col justify-between lg:col-span-6">
            {sportsRest.slice(0, 3).map((article) => (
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
    </div>
  );
}
