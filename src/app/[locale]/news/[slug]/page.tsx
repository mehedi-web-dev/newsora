import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  BookmarkIcon,
  ClockIcon,
  ShareIcon,
} from "@/components/icons";
import { NewsCard } from "@/components/news/NewsCard";
import { SectionHeading } from "@/components/news/SectionHeading";
import { TrendingNews } from "@/components/news/TrendingNews";
import { getArticleBySlug, getArticlesByLocale } from "@/data/news";
import { isValidLocale, locales } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export function generateStaticParams() {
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
  const article = getArticleBySlug(locale, slug);
  if (!article) {
    return { title: "Not Found" };
  }
  return {
    title: article.title,
    description: article.excerpt,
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

  const article = getArticleBySlug(locale, slug);
  if (!article) {
    notFound();
  }

  const dict = getDictionary(locale);
  const related = getArticlesByLocale(locale)
    .filter((item) => item.slug !== article.slug)
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="mb-6 flex items-center justify-between border-b border-border pb-3">
        <Link
          href={`/${locale}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-ink uppercase transition-colors hover:text-brand"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>{dict.article.backToHome}</span>
        </Link>

        <span className="bg-brand px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
          {dict.nav[article.category]}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <article className="lg:col-span-8">
          <header>
            <h1 className="font-serif text-3xl leading-tight font-bold text-ink sm:text-4xl">
              {article.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
              {article.excerpt}
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-y border-border py-3 text-xs text-ink-muted">
              <div>
                <span className="font-semibold text-ink">
                  {dict.article.byLabel} {article.author}
                </span>
                <span className="mx-2 text-border-strong" aria-hidden="true">
                  ·
                </span>
                <span>{article.authorRole}</span>
                <span className="mx-2 text-border-strong" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1">
                  <ClockIcon className="h-3.5 w-3.5" />
                  {dict.article.publishedLabel} {article.publishedAt} ({article.readTime})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 border border-border px-2.5 py-1 font-medium text-ink transition-colors hover:border-ink"
                >
                  <ShareIcon className="h-3.5 w-3.5" />
                  <span>{dict.article.shareLabel}</span>
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 border border-border px-2.5 py-1 font-medium text-ink transition-colors hover:border-ink"
                >
                  <BookmarkIcon className="h-3.5 w-3.5" />
                  <span>{dict.article.saveLabel}</span>
                </button>
              </div>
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

          <div className="mt-6 border border-border bg-surface p-3.5 text-xs leading-relaxed text-ink-secondary">
            {dict.article.demoNotice}
          </div>

          <div className="mt-6 space-y-5 text-base leading-relaxed text-ink sm:text-[17px]">
            {article.content.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <section aria-labelledby="related-heading" className="mt-12 border-t border-border pt-8">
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
  );
}
