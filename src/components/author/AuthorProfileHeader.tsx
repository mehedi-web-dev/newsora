import type { AuthorProfile, Locale } from "@/types/news";

interface AuthorProfileHeaderProps {
  author: AuthorProfile;
  locale: Locale;
  articleCount: number;
  demoBadge: string;
  publishedArticlesLabel: string;
}

export function AuthorProfileHeader({
  author,
  locale,
  articleCount,
  demoBadge,
  publishedArticlesLabel,
}: AuthorProfileHeaderProps) {
  return (
    <header className="border border-border border-t-4 border-t-brand bg-surface p-6 sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div
          aria-hidden="true"
          className="flex h-20 w-20 shrink-0 items-center justify-center bg-ink font-serif text-2xl font-bold text-white"
        >
          {author.initials}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="bg-brand px-2 py-0.5 text-[11px] font-bold tracking-wider text-white uppercase">
              {demoBadge}
            </span>
            <span className="text-xs font-semibold text-ink-muted">
              {articleCount} {publishedArticlesLabel}
            </span>
          </div>

          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {author.name[locale]}
          </h1>
          <p className="mt-1 text-sm font-semibold text-brand">{author.role[locale]}</p>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary sm:text-base">
            {author.bio[locale]}
          </p>

          {author.social && (
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-semibold">
              {author.social.x && (
                <a
                  href={author.social.x}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border border-border-strong bg-bg px-3 py-1 text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  X (Twitter)
                </a>
              )}
              {author.social.email && (
                <a
                  href={`mailto:${author.social.email}`}
                  className="border border-border-strong bg-bg px-3 py-1 text-ink transition-colors hover:border-brand hover:text-brand"
                >
                  {author.social.email}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
