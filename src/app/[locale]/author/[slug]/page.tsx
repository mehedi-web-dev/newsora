import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorProfileHeader } from "@/components/author/AuthorProfileHeader";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { NewsCard } from "@/components/news/NewsCard";
import { SectionHeading } from "@/components/news/SectionHeading";
import { newsProvider, resolveContentSource } from "@/lib/data-access/news-provider";
import { isValidLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const revalidate = 60;

export function generateStaticParams() {
  if (resolveContentSource() !== "demo") {
    return [];
  }
  return locales.flatMap((locale) =>
    newsProvider.getDemoAuthors().map((author) => ({
      locale,
      slug: author.slug,
    })),
  );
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
  const { author } = await newsProvider.getAuthorPageData(locale, slug);
  if (!author) {
    return { title: "Not Found" };
  }

  const otherLocale = locale === "bn" ? "en" : "bn";
  const name = author.name[locale] || author.name.en || slug;
  const bio = author.bio[locale] || author.bio.en || "";

  return {
    title: name,
    description: bio,
    alternates: {
      canonical: `/${locale}/author/${slug}`,
      languages: {
        [locale]: `/${locale}/author/${slug}`,
        [otherLocale]: `/${otherLocale}/author/${slug}`,
      },
    },
    openGraph: {
      type: "profile",
      title: `${name} | Newsora`,
      description: bio,
    },
  };
}

export default async function AuthorProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const { author, articles, total } = await newsProvider.getAuthorPageData(
    locale,
    slug,
  );

  if (!author) {
    notFound();
  }

  const displayName = author.name[locale] || author.name.en || slug;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumb
        items={[
          { label: dict.nav.home, href: `/${locale}` },
          { label: displayName },
        ]}
      />

      <AuthorProfileHeader
        author={author}
        locale={locale}
        articleCount={total}
        demoBadge={dict.authorPage.demoBadge}
        publishedArticlesLabel={dict.authorPage.publishedArticlesLabel}
      />

      <section aria-labelledby="author-articles-heading" className="mt-10">
        <SectionHeading
          id="author-articles-heading"
          title={dict.authorPage.articlesHeading}
        />

        {articles.length === 0 ? (
          <p className="border border-border bg-surface p-6 text-sm text-ink-secondary">
            {dict.authorPage.noArticles}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <NewsCard key={article.id} article={article} locale={locale} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
