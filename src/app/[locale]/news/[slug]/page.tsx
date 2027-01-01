import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/article/ArticleBody";
import { ArticleNavigation } from "@/components/article/ArticleNavigation";
import { AuthorBioCard } from "@/components/article/AuthorBioCard";
import { BackToTopButton } from "@/components/article/BackToTopButton";
import { ReadingProgressBar } from "@/components/article/ReadingProgressBar";
import { ShareControls } from "@/components/article/ShareControls";
import { TableOfContents } from "@/components/article/TableOfContents";
import { ArticleViewTracker } from "@/components/analytics/ArticleViewTracker";
import { ClockIcon } from "@/components/icons";
import { ActiveCategorySync } from "@/components/layout/ActiveCategoryContext";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { NewsCard } from "@/components/news/NewsCard";
import { SectionHeading } from "@/components/news/SectionHeading";
import { TrendingNews } from "@/components/news/TrendingNews";
import { getArticleHeadings, getArticlesByLocale } from "@/data/news";
import { newsProvider, resolveContentSource } from "@/lib/data-access/news-provider";
import { getAppUrl } from "@/lib/db/env";
import { isValidLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const revalidate = 60;

export function generateStaticParams() {
  if (resolveContentSource() !== "demo") {
    return [];
  }
  return locales.flatMap((locale) =>
    getArticlesByLocale(locale).map((article) => ({
      locale,
      slug: article.slug,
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
  const article = await newsProvider.getBySlug(locale, slug);
  if (!article) {
    return { title: "Not Found" };
  }

  const otherLocale = locale === "bn" ? "en" : "bn";
  const translated = await newsProvider.getTranslated(locale, slug, otherLocale);
  const languages: Record<string, string> = {
    [locale]: `/${locale}/news/${article.slug}`,
  };
  if (translated) {
    languages[otherLocale] = `/${otherLocale}/news/${translated.slug}`;
  }

  return {
    title: article.title,
    description: article.excerpt,
    alternates: {
      canonical: `/${locale}/news/${article.slug}`,
      languages,
    },
    openGraph: {
      type: "article",
      url: `/${locale}/news/${article.slug}`,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedIso,
      authors: [article.author],
      images: [
        {
          url: article.image,
          width: 1200,
          height: 675,
          alt: article.imageAlt,
        },
      ],
    },
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const article = await newsProvider.getBySlug(locale, slug);
  if (!article) {
    notFound();
  }

  const dict = getDictionary(locale);
  const [{ author: authorProfile }, { previous, next }, related] =
    await Promise.all([
      newsProvider.getAuthorPageData(locale, article.authorSlug),
      newsProvider.getAdjacent(locale, article.slug),
      newsProvider.getRelated(locale, article, 3),
    ]);

  const headings = getArticleHeadings(article);
  const categoryLabel =
    article.categoryLabel || dict.nav[article.category] || article.category;

  const baseUrl = getAppUrl().replace(/\/$/, "");
  const absoluteImage = article.image.startsWith("http")
    ? article.image
    : `${baseUrl}${article.image}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsArticle",
        mainEntityOfPage: `${baseUrl}/${locale}/news/${article.slug}`,
        headline: article.title,
        description: article.excerpt,
        datePublished: article.publishedIso,
        image: [absoluteImage],
        author: {
          "@type": "Person",
          name: article.author,
        },
        publisher: {
          "@type": "Organization",
          name: dict.brand.name,
        },
      },
      {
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
            name: categoryLabel,
            item: `${baseUrl}/${locale}/category/${article.category}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
          },
        ],
      },
    ],
  };

  return (
    <>
      <ActiveCategorySync slug={article.category} />
      <ArticleViewTracker articleId={article.id} locale={locale} />
      <ReadingProgressBar />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Breadcrumb
          items={[
            { label: dict.nav.home, href: `/${locale}` },
            {
              label: categoryLabel,
              href: `/${locale}/category/${article.category}`,
            },
            { label: article.title },
          ]}
        />

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <article className="lg:col-span-8">
            <header>
              <Link
                href={`/${locale}/category/${article.category}`}
                className="inline-block bg-brand px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase transition-colors hover:bg-brand-dark"
              >
                {categoryLabel}
              </Link>

              <h1 className="mt-3 font-serif text-3xl leading-tight font-bold text-ink sm:text-4xl">
                {article.title}
              </h1>

              <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
                {article.excerpt}
              </p>

              <div className="mt-5 flex flex-col gap-4 border-y border-border py-3.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <Link
                    href={`/${locale}/author/${article.authorSlug}`}
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center bg-ink font-serif text-xs font-bold text-white transition-colors hover:bg-brand"
                  >
                    {authorProfile?.initials ?? article.author.slice(0, 2).toUpperCase()}
                  </Link>

                  <div className="text-xs text-ink-muted">
                    <div>
                      <span className="mr-1">{dict.article.byLabel}</span>
                      <Link
                        href={`/${locale}/author/${article.authorSlug}`}
                        className="font-bold text-ink transition-colors hover:text-brand"
                      >
                        {article.author}
                      </Link>
                      {article.authorRole && (
                        <>
                          <span className="mx-1.5 text-border-strong" aria-hidden="true">
                            ·
                          </span>
                          <span>{article.authorRole}</span>
                        </>
                      )}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="inline-flex items-center gap-1">
                        <ClockIcon className="h-3.5 w-3.5 text-brand" />
                        <time dateTime={article.publishedIso}>
                          {dict.article.publishedLabel} {article.publishedAt}
                        </time>
                      </span>
                      {article.updatedAt && (
                        <>
                          <span className="text-border-strong" aria-hidden="true">
                            ·
                          </span>
                          <span>
                            {dict.article.updatedLabel} {article.updatedAt}
                          </span>
                        </>
                      )}
                      <span className="text-border-strong" aria-hidden="true">
                        ·
                      </span>
                      <span>{article.readTime}</span>
                    </div>
                  </div>
                </div>

                <ShareControls
                  title={article.title}
                  shareLabel={dict.article.shareLabel}
                  copyLinkLabel={dict.article.copyLinkLabel}
                  copiedLabel={dict.article.copiedLabel}
                  saveLabel={dict.article.saveLabel}
                  savedLabel={dict.article.savedLabel}
                />
              </div>
            </header>

            <figure className="mt-6">
              <div className="aspect-video w-full overflow-hidden bg-surface">
                <Image
                  src={article.image}
                  alt={article.imageAlt}
                  width={1200}
                  height={675}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-2 border-l-2 border-brand pl-3 text-xs text-ink-muted">
                {article.imageCaption}
              </figcaption>
            </figure>

            {resolveContentSource() === "demo" && (
              <div className="mt-6 border border-border bg-surface p-3.5 text-xs leading-relaxed text-ink-secondary">
                {dict.article.demoNotice}
              </div>
            )}

            <TableOfContents title={dict.article.tocTitle} headings={headings} />

            <ArticleBody article={article} />

            {article.tags.length > 0 && (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-border pt-5">
                <span className="text-xs font-bold tracking-wider text-ink-muted uppercase">
                  {dict.article.tagsLabel}:
                </span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/${locale}/search?q=${encodeURIComponent(tag)}`}
                    className="border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            {authorProfile && (
              <AuthorBioCard
                author={authorProfile}
                locale={locale}
                heading={dict.article.aboutAuthor}
                viewProfileLabel={dict.article.viewAuthorProfile}
              />
            )}

            <ArticleNavigation
              locale={locale}
              previous={previous}
              next={next}
              previousLabel={dict.article.previousArticle}
              nextLabel={dict.article.nextArticle}
            />

            <section aria-labelledby="related-heading" className="mt-10 pt-2">
              <SectionHeading id="related-heading" title={dict.article.relatedHeading} />
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                {related.map((item) => (
                  <NewsCard key={item.id} article={item} locale={locale} />
                ))}
              </div>
            </section>
          </article>

          <div className="lg:col-span-4">
            <TrendingNews locale={locale} />
          </div>
        </div>
      </div>

      <BackToTopButton label={dict.article.backToTop} />
    </>
  );
}
