"use client";

import { useState } from "react";
import { NewsCard } from "@/components/news/NewsCard";
import type { Locale, NewsArticle } from "@/types/news";

interface CategoryArticleListProps {
  articles: NewsArticle[];
  locale: Locale;
  loadMoreLabel: string;
  pageSize?: number;
}

export function CategoryArticleList({
  articles,
  locale,
  loadMoreLabel,
  pageSize = 6,
}: CategoryArticleListProps) {
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const visible = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((article) => (
          <NewsCard key={article.id} article={article} locale={locale} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + pageSize)}
            className="border border-ink bg-bg px-6 py-2.5 text-xs font-bold tracking-wider text-ink uppercase transition-colors hover:bg-ink hover:text-white"
          >
            {loadMoreLabel}
          </button>
        </div>
      )}
    </div>
  );
}
