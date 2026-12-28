import { notFound } from "next/navigation";
import { CategoryEditorialGrid } from "@/components/news/CategoryEditorialGrid";
import { CultureAndLifestyleSection } from "@/components/news/CultureAndLifestyleSection";
import { FeaturedNews } from "@/components/news/FeaturedNews";
import { LatestNewsSection } from "@/components/news/LatestNewsSection";
import { NewsletterSection } from "@/components/news/NewsletterSection";
import { TechAndSportsSection } from "@/components/news/TechAndSportsSection";
import { TrendingNews } from "@/components/news/TrendingNews";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const revalidate = 60;

export default async function LocaleHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);

  return (
    <>
      <div className="border-b border-border bg-surface/60">
        <div className="mx-auto max-w-7xl px-4 py-1.5 text-[11px] font-medium text-ink-muted sm:px-6 lg:px-8">
          {dict.brand.demoBanner}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FeaturedNews locale={locale} />

        <div className="grid grid-cols-1 gap-8 border-t border-border py-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LatestNewsSection locale={locale} />
          </div>
          <div className="lg:col-span-4">
            <TrendingNews locale={locale} />
          </div>
        </div>

        <CategoryEditorialGrid locale={locale} />

        <TechAndSportsSection locale={locale} />

        <CultureAndLifestyleSection locale={locale} />
      </div>

      <NewsletterSection copy={dict.newsletter} />
    </>
  );
}
