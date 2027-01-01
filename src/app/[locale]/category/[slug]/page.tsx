import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryArticleList } from "@/components/category/CategoryArticleList";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { NewsCard } from "@/components/news/NewsCard";
import { SectionHeading } from "@/components/news/SectionHeading";
import { TrendingNews } from "@/components/news/TrendingNews";
import { newsProvider } from "@/lib/data-access/news-provider";
import { getAppUrl } from "@/lib/db/env";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const revalidate = 60;

export async function generateStaticParams() {
  return newsProvider.getActiveCategorySitemapEntries();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isValidLocale(locale)) {
    return { title: "Newsora" };
  }

  const { category } = await newsProvider.getCategoryPageData(locale, slug);
  if (!category) {
    return { title: "Newsora" };
  }

  const otherLocale = locale === "bn" ? "en" : "bn";
  const title = category.title[locale] || category.title.en || slug;
  const description = category.description[locale] || category.description.en || "";
  const canonicalSlug = category.localizedSlugs?.[locale] || slug;
  const otherSlug = category.localizedSlugs?.[otherLocale] || slug;

  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/category/${canonicalSlug}`,
      languages: {
        [locale]: `/${locale}/category/${canonicalSlug}`,
        [otherLocale]: `/${otherLocale}/category/${otherSlug}`,
      },
    },
    openGraph: {
      type: "website",
      title: `${title} | Newsora`,
      description,
    },
  };
}

export default async function CategoryArchivePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const { category, articles, total } = await newsProvider.getCategoryPageData(
    locale,
    slug,
  );

  if (!category) {
    notFound();
  }

  const categoryTitle = category.title[locale] || category.title.en || slug;
  const categoryDesc = category.description[locale] || category.description.en || "";
  const [featured, ...rest] = articles;

  const baseUrl = getAppUrl().replace(/\/$/, "");
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: dict.nav.home,
        item: `${baseUrl}/${locale}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryTitle,
        item: `${baseUrl}/${locale}/category/${slug}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Breadcrumb
          items={[
            { label: dict.nav.home, href: `/${locale}` },
            { label: categoryTitle },
          ]}
        />

        <header className="mb-8 border-b-2 border-ink pb-6">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {categoryTitle}
            </h1>
            <span className="text-xs font-bold tracking-wider text-brand uppercase">
              {total} {dict.categoryPage.articlesCountSuffix}
            </span>
          </div>
          {categoryDesc && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
              {categoryDesc}
            </p>
          )}
        </header>

        {articles.length === 0 ? (
          <div className="border border-border bg-surface p-8 text-center">
            <h2 className="font-serif text-xl font-bold text-ink">
              {dict.categoryPage.emptyTitle}
            </h2>
            <p className="mt-2 text-sm text-ink-secondary">
              {dict.categoryPage.emptyDescription}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              {featured && (
                <section aria-labelledby="category-featured-heading" className="mb-10">
                  <SectionHeading
                    id="category-featured-heading"
                    title={dict.categoryPage.featuredInCategory}
                  />
                  <NewsCard article={featured} locale={locale} variant="lead" priority />
                </section>
              )}

              {rest.length > 0 && (
                <section aria-labelledby="category-more-heading">
                  <SectionHeading
                    id="category-more-heading"
                    title={dict.categoryPage.moreInCategory}
                  />
                  <CategoryArticleList
                    articles={rest}
                    locale={locale}
                    loadMoreLabel={dict.categoryPage.loadMore}
                  />
                </section>
              )}
            </div>

            <div className="space-y-8 lg:col-span-4">
              <TrendingNews locale={locale} />

              {(category.relatedLinks?.length || category.related.length > 0) && (
                <aside className="border border-border bg-surface p-5">
                  <h2 className="border-b border-border-strong pb-2 text-xs font-bold tracking-wider text-ink uppercase">
                    {dict.categoryPage.relatedCategories}
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {category.relatedLinks
                      ? category.relatedLinks.map((rel) => (
                          <li key={rel.key}>
                            <Link
                              href={rel.href}
                              className="flex items-center justify-between border-b border-border py-2 text-sm font-semibold text-ink transition-colors last:border-b-0 hover:text-brand"
                            >
                              <span>{rel.label}</span>
                              <span aria-hidden="true" className="text-brand">
                                →
                              </span>
                            </Link>
                          </li>
                        ))
                      : category.related.map((relSlug) => (
                          <li key={relSlug}>
                            <Link
                              href={`/${locale}/category/${relSlug}`}
                              className="flex items-center justify-between border-b border-border py-2 text-sm font-semibold text-ink transition-colors last:border-b-0 hover:text-brand"
                            >
                              <span>{dict.nav[relSlug]}</span>
                              <span aria-hidden="true" className="text-brand">
                                →
                              </span>
                            </Link>
                          </li>
                        ))}
                  </ul>
                </aside>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
