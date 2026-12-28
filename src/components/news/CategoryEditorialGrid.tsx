import { getArticlesByCategory } from "@/data/news";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { CategorySlug, Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface CategoryEditorialGridProps {
  locale: Locale;
}

const mainCategories: readonly CategorySlug[] = [
  "national",
  "international",
  "politics",
  "business",
];

export function CategoryEditorialGrid({ locale }: CategoryEditorialGridProps) {
  const dict = getDictionary(locale);

  return (
    <section aria-label="Editorial categories" className="border-t border-border py-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {mainCategories.map((category) => {
          const items = getArticlesByCategory(locale, category);
          const [lead, ...rest] = items;

          return (
            <div
              key={category}
              id={category}
              className="scroll-mt-32 border-b border-border pb-6 md:border-b-0 md:pb-0"
            >
              <SectionHeading
                title={dict.nav[category]}
                viewAllLabel={dict.sections.viewAll}
                viewAllHref={`/${locale}#${category}`}
              />

              {lead && (
                <div className="mb-4">
                  <NewsCard article={lead} locale={locale} />
                </div>
              )}

              <div className="flex flex-col">
                {rest.slice(0, 3).map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    locale={locale}
                    variant="compact"
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
