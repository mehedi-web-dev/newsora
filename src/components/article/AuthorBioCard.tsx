import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";
import type { AuthorProfile, Locale } from "@/types/news";

interface AuthorBioCardProps {
  author: AuthorProfile;
  locale: Locale;
  heading: string;
  viewProfileLabel: string;
}

export function AuthorBioCard({
  author,
  locale,
  heading,
  viewProfileLabel,
}: AuthorBioCardProps) {
  return (
    <section
      aria-label={heading}
      className="mt-10 border border-border border-t-2 border-t-ink bg-surface p-5 sm:p-6"
    >
      <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
        {heading}
      </p>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div
          aria-hidden="true"
          className="flex h-14 w-14 shrink-0 items-center justify-center bg-ink font-serif text-lg font-bold text-white"
        >
          {author.initials}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-lg font-bold text-ink">
            <Link
              href={`/${locale}/author/${author.slug}`}
              className="transition-colors hover:text-brand"
            >
              {author.name[locale]}
            </Link>
          </h3>
          <p className="text-xs font-semibold text-brand">{author.role[locale]}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {author.bio[locale]}
          </p>
        </div>

        <Link
          href={`/${locale}/author/${author.slug}`}
          className="inline-flex shrink-0 items-center gap-1 self-start border border-border-strong bg-bg px-3 py-1.5 text-xs font-bold tracking-wide text-ink uppercase transition-colors hover:border-brand hover:text-brand sm:self-center"
        >
          <span>{viewProfileLabel}</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}
