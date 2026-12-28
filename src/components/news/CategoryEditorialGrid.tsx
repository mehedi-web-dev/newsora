import { getArticlesByCategory } from "@/data/news";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface CategoryEditorialGridProps {
  locale: Locale;
}

export function CategoryEditorialGrid({ locale }: CategoryEditorialGridProps) {
  const dict = getDictionary(locale);
  const nationalItems = getArticlesByCategory(locale, "national");
  const internationalItems = getArticlesByCategory(locale, "international");
  const politicsItems = getArticlesByCategory(locale, "politics");
  const businessItems = getArticlesByCategory(locale, "business");

  const [nationalLead, ...nationalRest] = nationalItems;

  return (
    <div className="space-y-10 border-t border-border py-8">
      {/* National: 12-column spotlight (featured story + horizontal supporting list) */}
      <section id="national" aria-labelledby="national-heading" className="scroll-mt-32">
        <SectionHeading
          id="national-heading"
          title={dict.nav.national}
          viewAllLabel={dict.sections.viewAll}
          viewAllHref={`/${locale}/category/national`}
        />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 lg:border-r lg:border-border lg:pr-8">
            {nationalLead && (
              <NewsCard article={nationalLead} locale={locale} variant="default" />
            )}
          </div>
          <div className="flex flex-col justify-between lg:col-span-5">
            {nationalRest.slice(0, 3).map((article) => (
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

      {/* International: 3-column world dispatches strip */}
      <section
        id="international"
        aria-labelledby="international-heading"
        className="scroll-mt-32 border-t border-border pt-8"
      >
        <SectionHeading
          id="international-heading"
          title={dict.nav.international}
          viewAllLabel={dict.sections.viewAll}
          viewAllHref={`/${locale}/category/international`}
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {internationalItems.slice(0, 3).map((article) => (
            <NewsCard key={article.id} article={article} locale={locale} />
          ))}
        </div>
      </section>

      {/* Politics & Business: 2-column split with vertical editorial rule */}
      <section
        aria-label={`${dict.nav.politics} & ${dict.nav.business}`}
        className="border-t border-border pt-8"
      >
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          <div
            id="politics"
            className="scroll-mt-32 md:border-r md:border-border md:pr-8"
          >
            <SectionHeading
              title={dict.nav.politics}
              viewAllLabel={dict.sections.viewAll}
              viewAllHref={`/${locale}/category/politics`}
            />
            {politicsItems[0] && (
              <div className="mb-4">
                <NewsCard article={politicsItems[0]} locale={locale} />
              </div>
            )}
            <div className="flex flex-col">
              {politicsItems.slice(1, 3).map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  locale={locale}
                  variant="compact"
                />
              ))}
            </div>
          </div>

          <div id="business" className="scroll-mt-32">
            <SectionHeading
              title={dict.nav.business}
              viewAllLabel={dict.sections.viewAll}
              viewAllHref={`/${locale}/category/business`}
            />
            {businessItems[0] && (
              <div className="mb-4">
                <NewsCard article={businessItems[0]} locale={locale} />
              </div>
            )}
            <div className="flex flex-col">
              {businessItems.slice(1, 3).map((article) => (
                <NewsCard
                  key={article.id}
                  article={article}
                  locale={locale}
                  variant="compact"
                />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
