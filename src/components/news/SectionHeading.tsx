import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

interface SectionHeadingProps {
  id?: string;
  title: string;
  viewAllLabel?: string;
  viewAllHref?: string;
}

export function SectionHeading({
  id,
  title,
  viewAllLabel,
  viewAllHref,
}: SectionHeadingProps) {
  return (
    <div className="mb-5 flex items-center justify-between border-b-2 border-ink pb-2">
      <div className="flex items-center gap-2.5">
        <span className="inline-block h-4 w-1.5 bg-brand" aria-hidden="true" />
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
          className="inline-flex items-center gap-1 text-xs font-bold tracking-wide text-brand uppercase transition-colors hover:text-brand-dark"
        >
          <span>{viewAllLabel}</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
