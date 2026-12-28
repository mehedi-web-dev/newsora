import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorProfileHeader } from "@/components/author/AuthorProfileHeader";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { NewsCard } from "@/components/news/NewsCard";
import { SectionHeading } from "@/components/news/SectionHeading";
import { getAllAuthors, getAuthorBySlug } from "@/data/authors";
import { getArticlesByAuthor } from "@/data/news";
import { isValidLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getAllAuthors().map((author) => ({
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
  const author = getAuthorBySlug(slug);
  if (!author) {
    return { title: "Not Found" };
  }

  const otherLocale = locale === "bn" ? "en" : "bn";
  return {
    title: author.name[locale],
    description: author.bio[locale],
    alternates: {
      canonical: `/${locale}/author/${slug}`,
      languages: {
        [locale]: `/${locale}/author/${slug}`,
        [otherLocale]: `/${otherLocale}/author/${slug}`,
      },
    },
    openGraph: {
      type: "profile",
      title: `${author.name[locale]} | Newsora`,
      description: author.bio[locale],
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

  const author = getAuthorBySlug(slug);
  if (!author) {
    notFound();
  }

  const dict = getDictionary(locale);
  const articles = getArticlesByAuthor(locale, author.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumb
        items={[
          { label: dict.nav.home, href: `/${locale}` },
          { label: author.name[locale] },
        ]}
      />

      <AuthorProfileHeader
        author={author}
        locale={locale}
        articleCount={articles.length}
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
