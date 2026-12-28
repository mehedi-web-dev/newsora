import { newsProvider } from "@/lib/data-access/news-provider";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/news";
import { NewsCard } from "./NewsCard";
import { SectionHeading } from "./SectionHeading";

interface FeaturedNewsProps {
  locale: Locale;
}

export async function FeaturedNews({ locale }: FeaturedNewsProps) {
  const dict = getDictionary(locale);
  const { lead, supporting } = await newsProvider.getFeatured(locale);

  if (!lead) {
    return null;
  }

  const [secondaryLead, ...compactSupporting] = supporting;

  return (
    <section aria-labelledby="featured-heading" className="py-6 sm:py-8">
      <SectionHeading id="featured-heading" title={dict.sections.featured} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 lg:border-r lg:border-border lg:pr-8">
          <NewsCard article={lead} locale={locale} variant="lead" priority />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5">
          {secondaryLead && (
            <div className="border-b border-border pb-5">
              <NewsCard article={secondaryLead} locale={locale} variant="default" />
            </div>
          )}

          <div className="flex flex-col">
            {compactSupporting.map((article) => (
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
