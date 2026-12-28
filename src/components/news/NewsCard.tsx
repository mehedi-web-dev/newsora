import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ClockIcon } from "@/components/icons";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, NewsArticle } from "@/types/news";

interface NewsCardProps {
  article: NewsArticle;
  locale: Locale;
  variant?: "default" | "lead" | "compact" | "horizontal" | "featured-row";
  priority?: boolean;
  showExcerpt?: boolean;
}

export function NewsCard({
  article,
  locale,
  variant = "default",
  priority = false,
  showExcerpt = true,
}: NewsCardProps) {
  const dict = getDictionary(locale);
  const categoryLabel =
    article.categoryLabel || dict.nav[article.category] || article.category;
  const href = `/${locale}/news/${article.slug}`;

  if (variant === "compact") {
    return (
      <article className="group border-b border-border py-3.5 first:pt-0 last:border-b-0 last:pb-0">
        <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold">
          <span className="tracking-wider text-brand uppercase">{categoryLabel}</span>
          <span className="text-border-strong" aria-hidden="true">
            ·
          </span>
          <span className="text-ink-muted">{article.publishedAt}</span>
        </div>
        <h3 className="text-sm leading-snug font-bold text-ink transition-colors group-hover:text-brand sm:text-[15px]">
          <Link href={href} className="block group-hover:underline group-hover:decoration-brand/40 group-hover:underline-offset-2">
            {article.title}
          </Link>
        </h3>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group grid grid-cols-12 gap-3.5 border-b border-border py-3.5 first:pt-0 last:border-b-0 last:pb-0">
        <div className="col-span-4 overflow-hidden bg-surface">
          <Link href={href} className="block aspect-video w-full overflow-hidden">
            <Image
              src={article.image}
              alt={article.imageAlt}
              width={400}
              height={225}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>
        </div>
        <div className="col-span-8 flex flex-col justify-center">
          <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
            <span className="tracking-wider text-brand uppercase">{categoryLabel}</span>
            <span className="text-border-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-ink-muted">{article.publishedAt}</span>
          </div>
          <h3 className="text-sm leading-snug font-bold text-ink transition-colors group-hover:text-brand sm:text-[15px]">
            <Link href={href}>{article.title}</Link>
          </h3>
        </div>
      </article>
    );
  }

  if (variant === "featured-row") {
    return (
      <article className="group grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-6">
          <Link
            href={href}
            className="block aspect-video w-full overflow-hidden bg-surface"
          >
            <Image
              src={article.image}
              alt={article.imageAlt}
              width={800}
              height={450}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </Link>
        </div>
        <div className="flex flex-col justify-center md:col-span-6">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="bg-brand px-2 py-0.5 text-[11px] tracking-wider text-white uppercase">
              {categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-ink-muted">
              <ClockIcon className="h-3.5 w-3.5" />
              {article.publishedAt}
            </span>
          </div>
          <h3 className="font-serif text-xl leading-snug font-bold text-ink transition-colors group-hover:text-brand sm:text-2xl">
            <Link href={href}>{article.title}</Link>
          </h3>
          {showExcerpt && (
            <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
              {article.excerpt}
            </p>
          )}
          <p className="mt-3 text-xs font-medium text-ink-muted">
            {article.author} · {article.readTime}
          </p>
        </div>
      </article>
    );
  }

  if (variant === "lead") {
    return (
      <article className="group flex flex-col">
        <Link
          href={href}
          className="relative block aspect-video w-full overflow-hidden bg-surface"
        >
          <Image
            src={article.image}
            alt={article.imageAlt}
            width={1200}
            height={675}
            priority={priority}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
          />
          <span className="absolute bottom-3 left-3 bg-brand px-2.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
            {categoryLabel}
          </span>
        </Link>

        <div className="mt-4">
          <div className="mb-2 flex flex-wrap items-center gap-2.5 text-xs font-medium text-ink-muted">
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-3.5 w-3.5 text-brand" />
              {article.publishedAt}
            </span>
            <span className="text-border-strong" aria-hidden="true">
              ·
            </span>
            <span>{article.readTime}</span>
          </div>

          <h3 className="font-serif text-2xl leading-tight font-bold text-ink transition-colors group-hover:text-brand sm:text-3xl lg:text-[36px]">
            <Link href={href}>{article.title}</Link>
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            {article.excerpt}
          </p>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs">
            <span className="font-medium text-ink-muted">
              <strong className="font-semibold text-ink">{article.author}</strong> ·{" "}
              {article.authorRole}
            </span>
            <Link
              href={href}
              className="inline-flex items-center gap-1 font-bold tracking-wide text-brand uppercase transition-colors hover:text-brand-dark"
            >
              <span>{dict.sections.viewAll}</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col border-b border-border pb-5">
      <Link
        href={href}
        className="block aspect-video w-full overflow-hidden bg-surface"
      >
        <Image
          src={article.image}
          alt={article.imageAlt}
          width={640}
          height={360}
          priority={priority}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="mt-3.5 flex flex-1 flex-col">
        <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
          <span className="tracking-wider text-brand uppercase">{categoryLabel}</span>
          <span className="text-border-strong" aria-hidden="true">
            ·
          </span>
          <span className="text-ink-muted">{article.publishedAt}</span>
        </div>

        <h3 className="font-serif text-lg leading-snug font-bold text-ink transition-colors group-hover:text-brand">
          <Link href={href}>{article.title}</Link>
        </h3>

        {showExcerpt && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
            {article.excerpt}
          </p>
        )}

        <p className="mt-auto pt-3 text-[11px] font-medium text-ink-muted">
          {article.author} · {article.readTime}
        </p>
      </div>
    </article>
  );
}
