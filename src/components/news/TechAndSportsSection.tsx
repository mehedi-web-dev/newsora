import { newsProvider } from "@/lib/data-access/news-provider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface TechAndSportsSectionProps {
  locale: Locale;
}

export async function TechAndSportsSection({
  locale,
}: TechAndSportsSectionProps) {
  const dict = getDictionary(locale);
  const [techRes, sportsRes] = await Promise.all([
    newsProvider.getCategoryPageData(locale, "technology"),
    newsProvider.getCategoryPageData(locale, "sports"),
  ]);

  const [techLead, ...techRest] = techRes.articles;
  const [sportsLead, ...sportsRest] = sportsRes.articles;

  return (
    <div className="space-y-10 border-t border-border py-8">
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
