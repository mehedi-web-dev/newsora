import Image from "next/image";
import Link from "next/link";
import { ClockIcon } from "@/components/icons";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, NewsArticle } from "@/types/news";

interface NewsCardProps {
  article: NewsArticle;
  locale: Locale;
  variant?: "default" | "lead" | "compact" | "horizontal";
  priority?: boolean;
}

export function NewsCard({
  article,
  locale,
  variant = "default",
  priority = false,
}: NewsCardProps) {
  const dict = getDictionary(locale);
  const categoryLabel = dict.nav[article.category];
  const href = `/${locale}/news/${article.slug}`;

  if (variant === "compact") {
    return (
      <article className="group border-b border-border py-3 first:pt-0 last:border-b-0 last:pb-0">
        <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold">
          <span className="tracking-wide text-brand uppercase">{categoryLabel}</span>
          <span className="text-border-strong" aria-hidden="true">
            ·
          </span>
          <span className="text-ink-muted">{article.publishedAt}</span>
        </div>
        <h3 className="text-sm leading-snug font-bold text-ink transition-colors group-hover:text-brand sm:text-[15px]">
          <Link href={href} className="block">
            {article.title}
          </Link>
        </h3>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group grid grid-cols-12 gap-3 border-b border-border py-3.5 first:pt-0 last:border-b-0 last:pb-0">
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
          <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold">
            <span className="tracking-wide text-brand uppercase">{categoryLabel}</span>
            <span className="text-ink-muted">{article.publishedAt}</span>
          </div>
          <h3 className="text-sm leading-snug font-bold text-ink transition-colors group-hover:text-brand sm:text-base">
            <Link href={href}>{article.title}</Link>
          </h3>
        </div>
      </article>
    );
  }

  if (variant === "lead") {
    return (
      <article className="group flex flex-col">
        <Link
          href={href}
          className="block aspect-video w-full overflow-hidden bg-surface"
        >
          <Image
            src={article.image}
            alt={article.imageAlt}
            width={1200}
            height={675}
            priority={priority}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.01]"
          />
        </Link>

        <div className="mt-4">
          <div className="mb-2 flex flex-wrap items-center gap-2.5 text-xs font-semibold">
            <span className="bg-brand px-2 py-0.5 text-[11px] tracking-wider text-white uppercase">
              {categoryLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-ink-muted">
              <ClockIcon className="h-3.5 w-3.5" />
              {article.publishedAt}
            </span>
            <span className="text-border-strong" aria-hidden="true">
              ·
            </span>
            <span className="text-ink-muted">{article.readTime}</span>
          </div>

          <h3 className="font-serif text-2xl leading-tight font-bold text-ink transition-colors group-hover:text-brand sm:text-3xl lg:text-[34px]">
            <Link href={href}>{article.title}</Link>
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
            {article.excerpt}
          </p>

          <p className="mt-3 text-xs font-medium text-ink-muted">
            {article.author} — {article.authorRole}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col border-b border-border pb-5">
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

      <div className="mt-3 flex flex-1 flex-col">
        <div className="mb-1.5 flex items-center gap-2 text-[11px] font-semibold">
          <span className="tracking-wider text-brand uppercase">{categoryLabel}</span>
          <span className="text-border-strong" aria-hidden="true">
            ·
          </span>
          <span className="text-ink-muted">{article.publishedAt}</span>
        </div>

        <h3 className="font-serif text-lg leading-snug font-bold text-ink transition-colors group-hover:text-brand">
          <Link href={href}>{article.title}</Link>
        </h3>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
          {article.excerpt}
        </p>
      </div>
    </article>
  );
}
