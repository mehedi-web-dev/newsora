import { newsProvider } from "@/lib/data-access/news-provider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface CategoryEditorialGridProps {
  locale: Locale;
}

export async function CategoryEditorialGrid({
  locale,
}: CategoryEditorialGridProps) {
  const dict = getDictionary(locale);
  const [nationalRes, internationalRes, politicsRes, businessRes] =
    await Promise.all([
      newsProvider.getCategoryPageData(locale, "national"),
      newsProvider.getCategoryPageData(locale, "international"),
      newsProvider.getCategoryPageData(locale, "politics"),
      newsProvider.getCategoryPageData(locale, "business"),
    ]);

  const [nationalLead, ...nationalRest] = nationalRes.articles;
  const internationalItems = internationalRes.articles;
  const politicsItems = politicsRes.articles;
  const businessItems = businessRes.articles;

  return (
    <div className="space-y-10 border-t border-border py-8">
      <section id="national" aria-labelledby="national-heading" className="scroll-mt-32">
        <SectionHeading
          id="national-heading"
          title={dict.nav.national}
          viewAllLabel={dict.sections.viewAll}
          viewAllHref={`/${locale}/category/national`}
        />

        {nationalLead ? (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7 lg:border-r lg:border-border lg:pr-8">
              <NewsCard article={nationalLead} locale={locale} variant="default" />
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
        ) : (
          <p className="text-sm text-ink-muted">{dict.categoryPage.emptyDescription}</p>
        )}
      </section>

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
