import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

interface SectionHeadingProps {
  id?: string;
  title: string;
  subtitle?: string;
  viewAllLabel?: string;
  viewAllHref?: string;
}

export function SectionHeading({
  id,
  title,
  subtitle,
  viewAllLabel,
  viewAllHref,
}: SectionHeadingProps) {
  return (
    <div className="mb-5 border-t-2 border-ink border-b border-b-border pt-2.5 pb-2.5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="inline-block h-4 w-1.5 shrink-0 bg-brand" aria-hidden="true" />
          <h2
            id={id}
            className="font-serif text-xl font-bold tracking-tight text-ink sm:text-2xl"
          >
            {title}
          </h2>
        </div>

        {viewAllLabel && viewAllHref && (
          <Link
            href={viewAllHref}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold tracking-wider text-brand uppercase transition-colors hover:text-brand-dark"
          >
            <span>{viewAllLabel}</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 pl-4 text-xs text-ink-muted">{subtitle}</p>
      )}
    </div>
  );
}
