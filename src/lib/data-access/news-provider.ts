import {
  getArticleBySlug,
  getArticlesByAuthor,
  getArticlesByCategory,
  getArticlesByLocale,
  getBreakingArticles,
  getFeaturedArticles,
  getLatestArticles,
  getTranslatedArticle,
  getTrendingArticles,
  searchArticles,
} from "@/data/news";
import type { CategorySlug, Locale, NewsArticle } from "@/types/news";

export type DataSourceMode = "demo" | "mongodb";

export function getDataSourceMode(): DataSourceMode {
  return process.env.NEWSORA_DATA_SOURCE === "mongodb" ? "mongodb" : "demo";
}

/**
 * Frontend Data-Access Abstraction
 *
 * Keeps Phase 1–3 UI components decoupled from the underlying storage layer.
 * Currently backed by demonstration data; later phases can swap to MongoDB
 * repositories when NEWSORA_DATA_SOURCE=mongodb is enabled.
 */
export const newsProvider = {
  getByLocale(locale: Locale): NewsArticle[] {
    return getArticlesByLocale(locale);
  },
  getBySlug(locale: Locale, slug: string): NewsArticle | undefined {
    return getArticleBySlug(locale, slug);
  },
  getTranslated(
    locale: Locale,
    slug: string,
    targetLocale: Locale,
  ): NewsArticle | undefined {
    return getTranslatedArticle(locale, slug, targetLocale);
  },
  getByCategory(locale: Locale, category: CategorySlug): NewsArticle[] {
    return getArticlesByCategory(locale, category);
  },
  getByAuthor(locale: Locale, authorSlug: string): NewsArticle[] {
    return getArticlesByAuthor(locale, authorSlug);
  },
  getFeatured(locale: Locale) {
    return getFeaturedArticles(locale);
  },
  getLatest(locale: Locale, limit = 6): NewsArticle[] {
    return getLatestArticles(locale, limit);
  },
  getTrending(locale: Locale): NewsArticle[] {
    return getTrendingArticles(locale);
  },
  getBreaking(locale: Locale): NewsArticle[] {
    return getBreakingArticles(locale);
  },
  search(locale: Locale, query: string): NewsArticle[] {
    return searchArticles(locale, query);
  },
};
