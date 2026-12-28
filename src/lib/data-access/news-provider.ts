import { getAllAuthors, getAuthorBySlug } from "@/data/authors";
import { getCategoryInfo, isValidCategory } from "@/data/categories";
import {
  getAdjacentArticles,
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
import { getServerEnv, isDemoFallbackEnabled } from "@/lib/db/env";
import {
  findAllPublishedSitemapEntries,
  findPublicArticleBySlug,
  findPublicArticles,
  findPublicAuthorWithArticles,
  findPublicBreakingArticles,
  findPublicCategoryWithArticles,
  findPublicFeaturedArticles,
  findPublicTranslatedArticle,
  searchPublicArticles,
} from "@/repositories/public-news.repository";
import type {
  AuthorProfile,
  CategoryInfo,
  Locale,
  NewsArticle,
} from "@/types/news";

export type ContentSource = "mongodb" | "demo" | "unconfigured";

export function resolveContentSource(): ContentSource {
  const { MONGODB_URI } = getServerEnv();
  if (MONGODB_URI) {
    return "mongodb";
  }
  return isDemoFallbackEnabled() ? "demo" : "unconfigured";
}

function shouldIncludeDemoInMongo(): boolean {
  return process.env.ENABLE_DEMO_FALLBACK === "true";
}

export const newsProvider = {
  async getByLocale(locale: Locale, limit = 24): Promise<NewsArticle[]> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicArticles(locale, {
        limit,
        includeDemo: shouldIncludeDemoInMongo(),
      });
    }
    if (source === "demo") {
      return getArticlesByLocale(locale).slice(0, limit);
    }
    return [];
  },

  async getBySlug(locale: Locale, slug: string): Promise<NewsArticle | undefined> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicArticleBySlug(locale, slug, shouldIncludeDemoInMongo());
    }
    if (source === "demo") {
      return getArticleBySlug(locale, slug);
    }
    return undefined;
  },

  async getTranslated(
    locale: Locale,
    slug: string,
    targetLocale: Locale,
  ): Promise<NewsArticle | undefined> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicTranslatedArticle(
        locale,
        slug,
        targetLocale,
        shouldIncludeDemoInMongo(),
      );
    }
    if (source === "demo") {
      return getTranslatedArticle(locale, slug, targetLocale);
    }
    return undefined;
  },

  async getFeatured(
    locale: Locale,
  ): Promise<{ lead?: NewsArticle; supporting: NewsArticle[] }> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicFeaturedArticles(locale, shouldIncludeDemoInMongo());
    }
    if (source === "demo") {
      return getFeaturedArticles(locale);
    }
    return { supporting: [] };
  },

  async getLatest(locale: Locale, limit = 6): Promise<NewsArticle[]> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicArticles(locale, {
        limit,
        includeDemo: shouldIncludeDemoInMongo(),
      });
    }
    if (source === "demo") {
      return getLatestArticles(locale, limit);
    }
    return [];
  },

  async getTrending(locale: Locale): Promise<NewsArticle[]> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicArticles(locale, {
        limit: 5,
        includeDemo: shouldIncludeDemoInMongo(),
      });
    }
    if (source === "demo") {
      return getTrendingArticles(locale);
    }
    return [];
  },

  async getBreaking(locale: Locale): Promise<NewsArticle[]> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicBreakingArticles(locale, shouldIncludeDemoInMongo());
    }
    if (source === "demo") {
      return getBreakingArticles(locale);
    }
    return [];
  },

  async getCategoryPageData(
    locale: Locale,
    categorySlug: string,
  ): Promise<{
    category?: CategoryInfo;
    articles: NewsArticle[];
    total: number;
  }> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      const dbResult = await findPublicCategoryWithArticles(
        locale,
        categorySlug,
        shouldIncludeDemoInMongo(),
      );
      if (dbResult.category && isValidCategory(dbResult.category.slug)) {
        dbResult.category.related = getCategoryInfo(dbResult.category.slug).related;
      }
      return dbResult;
    }
    if (source === "demo" && isValidCategory(categorySlug)) {
      const articles = getArticlesByCategory(locale, categorySlug);
      return {
        category: getCategoryInfo(categorySlug),
        articles,
        total: articles.length,
      };
    }
    return { articles: [], total: 0 };
  },

  async getAuthorPageData(
    locale: Locale,
    authorSlug: string,
  ): Promise<{
    author?: AuthorProfile;
    articles: NewsArticle[];
    total: number;
  }> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findPublicAuthorWithArticles(
        locale,
        authorSlug,
        shouldIncludeDemoInMongo(),
      );
    }
    if (source === "demo") {
      const author = getAuthorBySlug(authorSlug);
      if (!author) return { articles: [], total: 0 };
      const articles = getArticlesByAuthor(locale, author.slug);
      return { author, articles, total: articles.length };
    }
    return { articles: [], total: 0 };
  },

  async getAdjacent(
    locale: Locale,
    slug: string,
  ): Promise<{ previous?: NewsArticle; next?: NewsArticle }> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      const list = await findPublicArticles(locale, {
        limit: 20,
        includeDemo: shouldIncludeDemoInMongo(),
      });
      const idx = list.findIndex((item) => item.slug === slug);
      if (idx === -1) return {};
      return {
        previous: idx > 0 ? list[idx - 1] : undefined,
        next: idx < list.length - 1 ? list[idx + 1] : undefined,
      };
    }
    if (source === "demo") {
      return getAdjacentArticles(locale, slug);
    }
    return {};
  },

  async getRelated(
    locale: Locale,
    article: NewsArticle,
    limit = 3,
  ): Promise<NewsArticle[]> {
    const list = await this.getByLocale(locale, 24);
    return list
      .filter((item) => item.slug !== article.slug && item.category === article.category)
      .concat(
        list.filter(
          (item) => item.slug !== article.slug && item.category !== article.category,
        ),
      )
      .slice(0, limit);
  },

  async search(
    locale: Locale,
    query: string,
    page = 1,
    limit = 10,
  ): Promise<{
    articles: NewsArticle[];
    total: number;
    totalPages: number;
  }> {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return searchPublicArticles(
        locale,
        query,
        page,
        limit,
        shouldIncludeDemoInMongo(),
      );
    }
    if (source === "demo") {
      const all = searchArticles(locale, query);
      const start = (Math.max(1, page) - 1) * limit;
      return {
        articles: all.slice(start, start + limit),
        total: all.length,
        totalPages: Math.max(1, Math.ceil(all.length / limit)),
      };
    }
    return { articles: [], total: 0, totalPages: 1 };
  },

  async getSitemapEntries(): Promise<
    Array<{ locale: Locale; slug: string; lastModified: Date }>
  > {
    const source = resolveContentSource();
    if (source === "mongodb") {
      return findAllPublishedSitemapEntries(shouldIncludeDemoInMongo());
    }
    if (source === "demo") {
      const now = new Date();
      return (["bn", "en"] as const).flatMap((locale) =>
        getArticlesByLocale(locale).map((a) => ({
          locale,
          slug: a.slug,
          lastModified: new Date(a.publishedIso || now),
        })),
      );
    }
    return [];
  },

  getDemoAuthors(): readonly AuthorProfile[] {
    return getAllAuthors();
  },
};
