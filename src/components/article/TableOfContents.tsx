import type { ArticleHeading } from "@/types/news";

interface TableOfContentsProps {
  title: string;
  headings: ArticleHeading[];
}

export function TableOfContents({ title, headings }: TableOfContentsProps) {
  if (headings.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label={title}
      className="my-6 border border-border border-l-2 border-l-brand bg-surface p-4"
    >
      <h2 className="text-xs font-bold tracking-wider text-ink uppercase">
        {title}
      </h2>
      <ul className="mt-2.5 space-y-1.5 text-sm">
        {headings.map((heading) => (
          <li
            key={heading.id}
            className={heading.level === 3 ? "pl-4" : undefined}
          >
            <a
              href={`#${heading.id}`}
              className="inline-block text-ink-secondary transition-colors hover:text-brand hover:underline"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
