import Image from "next/image";
import { sanitizeEditorialHtml } from "@/lib/security/sanitize";
import type { NewsArticle } from "@/types/news";

interface ArticleBodyProps {
  article: NewsArticle;
}

export function ArticleBody({ article }: ArticleBodyProps) {
  if (article.contentHtml) {
    return (
      <div
        className="mt-6 max-w-prose space-y-5 text-base leading-[1.78] text-ink sm:text-[17px] [&_h2]:mt-6 [&_h2]:border-t [&_h2]:border-border [&_h2]:pt-5 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:mt-4 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:font-bold [&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-brand [&_blockquote]:bg-surface [&_blockquote]:px-5 [&_blockquote]:py-4 [&_blockquote]:italic [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:text-brand [&_a]:underline"
        dangerouslySetInnerHTML={{ __html: sanitizeEditorialHtml(article.contentHtml) }}
      />
    );
  }

  if (!article.blocks || article.blocks.length === 0) {
    return (
      <div className="mt-6 max-w-prose space-y-5 text-base leading-[1.78] text-ink sm:text-[17px]">
        {article.content.map((paragraph, idx) => (
          <p key={idx}>{paragraph}</p>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-6 max-w-prose space-y-5 text-base leading-[1.78] text-ink sm:text-[17px]">
      {article.blocks.map((block, idx) => {
        if (block.type === "paragraph") {
          return <p key={idx}>{block.text}</p>;
        }

        if (block.type === "heading") {
          if (block.level === 2) {
            return (
              <h2
                key={idx}
                id={block.id}
                className="scroll-mt-32 border-t border-border pt-6 font-serif text-2xl font-bold tracking-tight text-ink"
              >
                {block.text}
              </h2>
            );
          }
          return (
            <h3
              key={idx}
              id={block.id}
              className="scroll-mt-32 pt-3 font-serif text-xl font-bold tracking-tight text-ink"
            >
              {block.text}
            </h3>
          );
        }

        if (block.type === "blockquote") {
          return (
            <blockquote
              key={idx}
              className="my-6 border-l-4 border-brand bg-surface px-5 py-4"
            >
              <p className="font-serif text-lg leading-relaxed font-medium text-ink italic">
                “{block.quote}”
              </p>
              {block.attribution && (
                <footer className="mt-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
                  — {block.attribution}
                </footer>
              )}
            </blockquote>
          );
        }

        if (block.type === "list") {
          const ListTag = block.ordered ? "ol" : "ul";
          return (
            <ListTag
              key={idx}
              className={`my-4 space-y-2 pl-5 text-ink-secondary ${
                block.ordered ? "list-decimal" : "list-disc"
              }`}
            >
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className="leading-relaxed">
                  {item}
                </li>
              ))}
            </ListTag>
          );
        }

        if (block.type === "image") {
          return (
            <figure key={idx} className="my-7">
              <div className="aspect-video w-full overflow-hidden bg-surface">
                <Image
                  src={block.src}
                  alt={block.alt}
                  width={900}
                  height={506}
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-2 border-l-2 border-brand pl-3 text-xs text-ink-muted">
                {block.caption}
              </figcaption>
            </figure>
          );
        }

        return null;
      })}
    </div>
  );
}
