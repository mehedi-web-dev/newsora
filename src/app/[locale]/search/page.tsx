import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SearchIcon } from "@/components/icons";
import { Breadcrumb } from "@/components/layout/Breadcrumb";
import { TrendingNews } from "@/components/news/TrendingNews";
import { newsProvider } from "@/lib/data-access/news-provider";
import { isValidLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

export const dynamic = "force-dynamic";

function HighlightedText({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) {
    return <>{text}</>;
  }

  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "gi");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark key={idx} className="bg-brand/15 px-0.5 font-semibold text-ink">
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    return { title: "Newsora" };
  }
  const dict = getDictionary(locale);
  const otherLocale = locale === "bn" ? "en" : "bn";

  return {
    title: dict.searchPage.title,
    description: dict.searchPage.subtitle,
    alternates: {
      canonical: `/${locale}/search`,
      languages: {
        [locale]: `/${locale}/search`,
        [otherLocale]: `/${otherLocale}/search`,
      },
    },
  };
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { locale } = await params;
  const { q, page } = await searchParams;

  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const query = (q ?? "").trim();
  const currentPage = Math.max(1, Number(page) || 1);

  const { articles: results, total, totalPages } = query
    ? await newsProvider.search(locale, query, currentPage, 10)
    : { articles: [], total: 0, totalPages: 1 };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <Breadcrumb
        items={[
          { label: dict.nav.home, href: `/${locale}` },
          { label: dict.searchPage.title },
        ]}
      />

      <header className="mb-8 border-b-2 border-ink pb-6">
        <h1 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          {dict.searchPage.title}
        </h1>
        <p className="mt-2 text-sm text-ink-secondary sm:text-base">
          {dict.searchPage.subtitle}
        </p>

        <form
          action={`/${locale}/search`}
          method="get"
          role="search"
          className="mt-5 flex flex-col gap-2.5 sm:flex-row"
        >
          <label htmlFor="page-search-input" className="sr-only">
            {dict.searchPage.placeholder}
          </label>
          <input
            id="page-search-input"
            name="q"
            type="search"
            defaultValue={query}
            placeholder={dict.searchPage.placeholder}
            className="h-11 flex-1 border border-border-strong bg-bg px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-brand focus:outline-none"
          />
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 bg-brand px-6 text-xs font-bold tracking-wider text-white uppercase transition-colors hover:bg-brand-dark sm:flex-initial"
            >
              <SearchIcon className="h-4 w-4" />
              <span>{dict.searchPage.submit}</span>
            </button>

            {query && (
              <Link
                href={`/${locale}/search`}
                className="inline-flex h-11 items-center justify-center border border-border-strong bg-surface px-4 text-xs font-bold tracking-wider text-ink uppercase transition-colors hover:border-ink"
              >
                {dict.searchPage.clear}
              </Link>
            )}
          </div>
        </form>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {!query ? (
            <div className="border border-border bg-surface p-8">
              <h2 className="font-serif text-xl font-bold text-ink">
                {dict.searchPage.promptTitle}
              </h2>
              <p className="mt-2 text-sm text-ink-secondary">
                {dict.searchPage.promptDescription}
              </p>
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
                <p className="text-sm text-ink-secondary">
                  {dict.searchPage.resultsFor}{" "}
                  <strong className="font-bold text-ink">“{query}”</strong>
                </p>
                <span className="text-xs font-bold tracking-wider text-brand uppercase">
                  {total} {dict.searchPage.resultsCountSuffix}
                </span>
              </div>

              {results.length === 0 ? (
                <div className="border border-border bg-surface p-8">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    {dict.searchPage.emptyTitle}
                  </h2>
                  <p className="mt-2 text-sm text-ink-secondary">
                    {dict.searchPage.emptyDescription}
                  </p>
                  <Link
                    href={`/${locale}/search`}
                    className="mt-4 inline-block border border-ink px-4 py-2 text-xs font-bold tracking-wider text-ink uppercase transition-colors hover:bg-ink hover:text-white"
                  >
                    {dict.searchPage.clear}
                  </Link>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-border">
                    {results.map((article) => (
                      <article
                        key={article.id}
                        className="group grid grid-cols-1 gap-4 py-5 first:pt-0 sm:grid-cols-12"
                      >
                        <div className="sm:col-span-4">
                          <Link
                            href={`/${locale}/news/${article.slug}`}
                            className="block aspect-video w-full overflow-hidden bg-surface"
                          >
                            <Image
                              src={article.image}
                              alt={article.imageAlt}
                              width={480}
                              height={270}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                          </Link>
                        </div>

                        <div className="sm:col-span-8">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                            <Link
                              href={`/${locale}/category/${article.category}`}
                              className="tracking-wider text-brand uppercase hover:underline"
                            >
                              {article.categoryLabel || dict.nav[article.category] || article.category}
                            </Link>
                            <span className="text-border-strong" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-ink-muted">{article.publishedAt}</span>
                          </div>

                          <h2 className="font-serif text-xl leading-snug font-bold text-ink transition-colors group-hover:text-brand">
                            <Link href={`/${locale}/news/${article.slug}`}>
                              <HighlightedText text={article.title} query={query} />
                            </Link>
                          </h2>

                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                            <HighlightedText text={article.excerpt} query={query} />
                          </p>

                          <p className="mt-2.5 text-xs font-medium text-ink-muted">
                            {article.author} · {article.readTime}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs">
                      <span className="text-ink-muted">
                        {currentPage} / {totalPages}
                      </span>
                      <div className="flex gap-2">
                        {currentPage > 1 && (
                          <Link
                            href={`/${locale}/search?q=${encodeURIComponent(query)}&page=${currentPage - 1}`}
                            className="border border-border-strong px-3 py-1.5 font-semibold text-ink hover:border-brand"
                          >
                            ←
                          </Link>
                        )}
                        {currentPage < totalPages && (
                          <Link
                            href={`/${locale}/search?q=${encodeURIComponent(query)}&page=${currentPage + 1}`}
                            className="border border-border-strong px-3 py-1.5 font-semibold text-ink hover:border-brand"
                          >
                            →
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>

        <div className="lg:col-span-4">
          <TrendingNews locale={locale} />
        </div>
      </div>
    </div>
  );
}
