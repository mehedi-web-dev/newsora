import mongoose from "mongoose";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockConnectToDatabase,
  mockRevalidatePath,
  mockNewsFind,
  mockNewsFindOne,
  mockNewsCountDocuments,
  mockCategoryFind,
  mockCategoryFindOne,
  mockAuthorFind,
  mockAuthorFindOne,
} = vi.hoisted(() => ({
  mockConnectToDatabase: vi.fn(),
  mockRevalidatePath: vi.fn(),
  mockNewsFind: vi.fn(),
  mockNewsFindOne: vi.fn(),
  mockNewsCountDocuments: vi.fn(),
  mockCategoryFind: vi.fn(),
  mockCategoryFindOne: vi.fn(),
  mockAuthorFind: vi.fn(),
  mockAuthorFindOne: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mockRevalidatePath,
}));

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: mockConnectToDatabase,
}));

vi.mock("@/models/News", () => ({
  NewsModel: {
    find: mockNewsFind,
    findOne: mockNewsFindOne,
    countDocuments: mockNewsCountDocuments,
  },
}));

vi.mock("@/models/Category", () => ({
  CategoryModel: {
    find: mockCategoryFind,
    findOne: mockCategoryFindOne,
  },
}));

vi.mock("@/models/Author", () => ({
  AuthorModel: {
    find: mockAuthorFind,
    findOne: mockAuthorFindOne,
  },
}));

import { GET as resolveTranslationGet } from "@/app/api/news/resolve-translation/route";
import LocaleNotFound from "@/app/[locale]/not-found";
import sitemap from "@/app/sitemap";
import { BreakingNewsBar } from "@/components/layout/BreakingNewsBar";
import { revalidatePublicContent } from "@/lib/cache/revalidate";
import { newsProvider, resolveContentSource } from "@/lib/data-access/news-provider";
import { isNavItemActive } from "@/lib/navigation/active-nav";
import { isDemoFallbackEnabled } from "@/lib/db/env";
import {
  findPublicArticles,
  findPublicBreakingArticles,
  findPublicCategoryWithArticles,
  findPublicTranslatedArticle,
  searchPublicArticles,
} from "@/repositories/public-news.repository";

function createFindChain(result: unknown) {
  return {
    select: vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            skip: vi.fn().mockReturnValue({
              limit: vi.fn().mockReturnValue({
                lean: vi.fn().mockResolvedValue(result),
              }),
            }),
            limit: vi.fn().mockReturnValue({
              lean: vi.fn().mockResolvedValue(result),
            }),
          }),
        }),
      }),
      sort: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(result),
        }),
      }),
    }),
  };
}

describe("Phase 7 Live Database Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnectToDatabase.mockResolvedValue({});
  });

  it("disables demo fallback by default in production and selects mongodb when MONGODB_URI is set", () => {
    const prevEnv = process.env.NODE_ENV;
    const prevFlag = process.env.ENABLE_DEMO_FALLBACK;
    const prevMongo = process.env.MONGODB_URI;

    vi.stubEnv("NODE_ENV", "production");
    delete process.env.ENABLE_DEMO_FALLBACK;
    delete process.env.MONGODB_URI;

    expect(isDemoFallbackEnabled()).toBe(false);
    expect(resolveContentSource()).toBe("unconfigured");

    process.env.MONGODB_URI = "mongodb+srv://user:pass@cluster.example/newsora";
    expect(resolveContentSource()).toBe("mongodb");

    vi.unstubAllEnvs();
    if (prevEnv !== undefined) vi.stubEnv("NODE_ENV", prevEnv);
    if (prevFlag !== undefined) process.env.ENABLE_DEMO_FALLBACK = prevFlag;
    else delete process.env.ENABLE_DEMO_FALLBACK;
    if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    else delete process.env.MONGODB_URI;
  });

  it("enforces published-only, locale-specific, non-demo filtering in findPublicArticles", async () => {
    const sampleDoc = {
      _id: new mongoose.Types.ObjectId(),
      translationKey: "live-story-1",
      title: { bn: "বাংলা শিরোনাম" },
      slug: { bn: "bangla-slug" },
      excerpt: { bn: "সারসংক্ষেপ" },
      content: { bn: "<p>মূল সংবাদ</p>" },
      featuredImage: "/images/news/lead-infrastructure.svg",
      category: { name: { bn: "জাতীয়" }, slug: { en: "national" } },
      author: { name: { bn: "তারিক" }, slug: { en: "tariq-mahmud" } },
      tags: ["জাতীয়"],
      publishedAt: new Date(),
    };
    mockNewsFind.mockReturnValue(createFindChain([sampleDoc]));

    const articles = await findPublicArticles("bn", { limit: 6 });
    expect(articles).toHaveLength(1);
    expect(articles[0].slug).toBe("bangla-slug");
    expect(articles[0].contentHtml).toBe("<p>মূল সংবাদ</p>");

    const filterArg = mockNewsFind.mock.calls[0][0];
    expect(filterArg.status).toBe("PUBLISHED");
    expect(filterArg.availableLocales).toBe("bn");
    expect(filterArg.isDemo).toEqual({ $ne: true });
  });

  it("resolves cross-locale published translations and falls back when missing", async () => {
    const prevMongo = process.env.MONGODB_URI;
    process.env.MONGODB_URI = "mongodb+srv://user:pass@cluster.example/newsora";

    mockNewsFindOne
      .mockReturnValueOnce({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({ translationKey: "shared-key" }),
        }),
      })
      .mockReturnValueOnce({
        select: vi.fn().mockReturnValue({
          populate: vi.fn().mockReturnValue({
            populate: vi.fn().mockReturnValue({
              lean: vi.fn().mockResolvedValue({
                _id: new mongoose.Types.ObjectId(),
                translationKey: "shared-key",
                title: { en: "English Headline" },
                slug: { en: "english-slug" },
                excerpt: { en: "Excerpt" },
                content: { en: "Body" },
                featuredImage: "/images/news/lead-infrastructure.svg",
              }),
            }),
          }),
        }),
      });

    const translated = await findPublicTranslatedArticle("bn", "bangla-slug", "en");
    expect(translated?.slug).toBe("english-slug");

    // Missing translation returns fallback /{target} from API route
    mockNewsFindOne.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue(null),
      }),
    });
    const res = await resolveTranslationGet(
      new Request(
        "http://localhost:3000/api/news/resolve-translation?locale=bn&target=en&slug=untranslated",
      ),
    );
    const json = await res.json();
    expect(json.href).toBe("/en");

    if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    else delete process.env.MONGODB_URI;
  });

  it("escapes regex safely and paginates in searchPublicArticles", async () => {
    mockAuthorFind.mockReturnValue({
      select: vi.fn().mockReturnValue({
        limit: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([]),
        }),
      }),
    });
    mockNewsFind.mockReturnValue(createFindChain([]));
    mockNewsCountDocuments.mockResolvedValue(0);

    const result = await searchPublicArticles("en", "rail+corridor.*", 1, 10);
    expect(result.total).toBe(0);
    expect(result.totalPages).toBe(1);
    const filterArg = mockNewsFind.mock.calls[0][0];
    expect(filterArg.status).toBe("PUBLISHED");
  });

  it("revalidates public homepage, sitemap, and localized article paths", () => {
    revalidatePublicContent({
      slugs: { bn: "bn-story", en: "en-story" },
      categorySlugs: { en: "national" },
    });

    expect(mockRevalidatePath).toHaveBeenCalledWith("/bn");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/en");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/sitemap.xml");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/bn/news/bn-story");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/en/news/en-story");
    expect(mockRevalidatePath).toHaveBeenCalledWith("/en/category/national");
  });

  it("generates sitemap entries from eligible published articles", async () => {
    const prevMongo = process.env.MONGODB_URI;
    process.env.MONGODB_URI = "mongodb+srv://user:pass@cluster.example/newsora";

    mockNewsFind.mockReturnValue(
      createFindChain([
        {
          slug: { bn: "live-bn", en: "live-en" },
          availableLocales: ["bn", "en"],
          publishedAt: new Date(),
        },
      ]),
    );
    mockCategoryFind.mockReturnValue({
      select: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([
            {
              _id: "cat-1",
              name: { bn: "প্রযুক্তি", en: "Technology" },
              slug: { bn: "projukti", en: "technology" },
              sortOrder: 1,
            },
          ]),
        }),
      }),
    });

    const entries = await sitemap();
    expect(entries.some((e) => e.url.endsWith("/bn/news/live-bn"))).toBe(true);
    expect(entries.some((e) => e.url.endsWith("/en/news/live-en"))).toBe(true);
    expect(entries.some((e) => e.url.endsWith("/bn/category/projukti"))).toBe(true);
    expect(entries.some((e) => e.url.endsWith("/en/category/technology"))).toBe(true);

    if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    else delete process.env.MONGODB_URI;
  });

  it("loads active localized category navigation from MongoDB and handles DB errors gracefully", async () => {
    const prevMongo = process.env.MONGODB_URI;
    process.env.MONGODB_URI = "mongodb+srv://user:pass@cluster.example/newsora";

    mockCategoryFind.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue([
            {
              _id: "cat-tech",
              name: { bn: "প্রযুক্তি", en: "Technology" },
              slug: { bn: "projukti", en: "technology" },
              sortOrder: 1,
            },
            {
              _id: "cat-sci",
              name: { bn: "বিজ্ঞান", en: "Science" },
              slug: { bn: "biggan", en: "science" },
              sortOrder: 2,
            },
          ]),
        }),
      }),
    });

    const bnNav = await newsProvider.getNavigationItems("bn");
    expect(mockCategoryFind).toHaveBeenCalledWith({ status: "ACTIVE" });
    expect(bnNav).toEqual([
      { key: "home", label: "প্রচ্ছদ", href: "/bn" },
      { key: "technology", label: "প্রযুক্তি", href: "/bn/category/projukti" },
      { key: "science", label: "বিজ্ঞান", href: "/bn/category/biggan" },
    ]);

    mockCategoryFind.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          lean: vi.fn().mockRejectedValue(new Error("DB unavailable")),
        }),
      }),
    });
    const fallbackNav = await newsProvider.getNavigationItems("en");
    expect(fallbackNav).toEqual([{ key: "home", label: "Home", href: "/en" }]);

    if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    else delete process.env.MONGODB_URI;
  });

  it("handles empty active categories without 404 and returns undefined for missing/inactive categories", async () => {
    const activeCatId = new mongoose.Types.ObjectId();
    mockCategoryFindOne.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({
        _id: activeCatId,
        name: { bn: "পরিবেশ", en: "Environment" },
        slug: { bn: "poribesh", en: "environment" },
        description: { bn: "পরিবেশ সংবাদ", en: "Environment news" },
      }),
    });
    mockNewsFind.mockReturnValueOnce(createFindChain([]));
    mockNewsCountDocuments.mockResolvedValueOnce(0);
    mockCategoryFind.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    });

    const emptyActive = await findPublicCategoryWithArticles("bn", "poribesh");
    expect(emptyActive.category?.localizedSlugs).toEqual({
      bn: "poribesh",
      en: "environment",
    });
    expect(emptyActive.articles).toEqual([]);
    expect(emptyActive.total).toBe(0);

    mockCategoryFindOne.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue(null),
    });
    const missing = await findPublicCategoryWithArticles("bn", "politics");
    expect(missing.category).toBeUndefined();
    expect(missing.articles).toEqual([]);
  });

  it("renders professional bilingual 404 content without Phase 1 preview wording", () => {
    const rendered = renderToStaticMarkup(LocaleNotFound());
    expect(rendered).not.toContain("Phase 1");
    expect(rendered).toContain("Page Not Found");
    expect(rendered).toContain("পাতাটি পাওয়া যায়নি");
    expect(rendered).toContain("/bn");
    expect(rendered).toContain("/en");
  });

  it("highlights only the matching active navigation item across home, categories, articles, and search", () => {
    const bnNav = [
      { key: "home", label: "প্রচ্ছদ", href: "/bn" },
      { key: "technology", label: "প্রযুক্তি", href: "/bn/category/projukti" },
      { key: "environment", label: "পরিবেশ", href: "/bn/category/poribesh" },
    ];
    const enNav = [
      { key: "home", label: "Home", href: "/en" },
      { key: "technology", label: "Technology", href: "/en/category/technology" },
      { key: "environment", label: "Environment", href: "/en/category/environment" },
    ];

    // /bn highlights only Home
    expect(bnNav.map((item) => isNavItemActive(item, "/bn", "bn"))).toEqual([
      true,
      false,
      false,
    ]);
    // /en highlights only Home
    expect(enNav.map((item) => isNavItemActive(item, "/en", "en"))).toEqual([
      true,
      false,
      false,
    ]);
    // /bn/category/poribesh highlights Environment, NOT Home
    expect(
      bnNav.map((item) => isNavItemActive(item, "/bn/category/poribesh", "bn")),
    ).toEqual([false, false, true]);
    // /en/category/environment highlights Environment, NOT Home
    expect(
      enNav.map((item) => isNavItemActive(item, "/en/category/environment", "en")),
    ).toEqual([false, false, true]);
    // Article detail page highlights matching category
    expect(
      bnNav.map((item) =>
        isNavItemActive(
          item,
          "/bn/news/plastic-borjyo-komanor-upay",
          "bn",
          "poribesh",
        ),
      ),
    ).toEqual([false, false, true]);
    expect(
      enNav.map((item) =>
        isNavItemActive(
          item,
          "/en/news/how-ai-is-changing-everyday-life",
          "en",
          "technology",
        ),
      ),
    ).toEqual([false, true, false]);
    // Search and author pages highlight neither Home nor categories
    expect(
      bnNav.map((item) => isNavItemActive(item, "/bn/search", "bn")),
    ).toEqual([false, false, false]);
    expect(
      enNav.map((item) =>
        isNavItemActive(item, "/en/author/newsora-science-desk", "en"),
      ),
    ).toEqual([false, false, false]);
  });

  it("queries only published breaking articles and renders accessible bilingual BreakingNewsBar marquee", async () => {
    // 1. No breaking articles (bn & en): filter strictly requires PUBLISHED + isBreaking + non-demo
    for (const loc of ["bn", "en"] as const) {
      mockNewsFind.mockReturnValueOnce(createFindChain([]));
      const emptyBreaking = await findPublicBreakingArticles(loc);
      expect(emptyBreaking).toEqual([]);
      const breakingFilter = mockNewsFind.mock.calls.at(-1)?.[0];
      expect(breakingFilter.status).toBe("PUBLISHED");
      expect(breakingFilter.isBreaking).toBe(true);
      expect(breakingFilter.availableLocales).toBe(loc);
      expect(breakingFilter.isDemo).toEqual({ $ne: true });
      // Draft / Scheduled breaking articles cannot match status: "PUBLISHED"
      expect(breakingFilter.status).not.toBe("DRAFT");
      expect(breakingFilter.status).not.toBe("SCHEDULED");
      expect(BreakingNewsBar({ locale: loc, items: [] })).toBeNull();
    }

    const baseItem = {
      id: "b1",
      translationKey: "breaking-1",
      slug: "breaking-story-one",
      category: "national" as const,
      title: "Breaking English Headline",
      excerpt: "Summary",
      content: ["Body"],
      tags: [],
      authorSlug: "desk",
      author: "Desk",
      authorRole: "Editor",
      publishedAt: "Just now",
      publishedIso: new Date().toISOString(),
      readTime: "2 min",
      image: "/images/news/national-grid.svg",
      imageAlt: "Alt",
      imageCaption: "Caption",
      breaking: true,
    };

    // 2. One published breaking article (en & bn)
    const enMarkup = renderToStaticMarkup(
      BreakingNewsBar({ locale: "en", items: [baseItem] }),
    );
    expect(enMarkup).toContain("BREAKING NEWS");
    expect(enMarkup).toContain("/en/news/breaking-story-one");
    expect(enMarkup).toContain("Breaking English Headline");
    expect(enMarkup).toContain('aria-hidden="true"');
    expect(enMarkup).toContain('tabindex="-1"');

    const bnMarkup = renderToStaticMarkup(
      BreakingNewsBar({
        locale: "bn",
        items: [
          {
            ...baseItem,
            slug: "bangla-breaking-story",
            title: "জরুরি বাংলা শিরোনাম",
          },
        ],
      }),
    );
    expect(bnMarkup).toContain("সর্বশেষ");
    expect(bnMarkup).toContain("/bn/news/bangla-breaking-story");
    expect(bnMarkup).toContain("জরুরি বাংলা শিরোনাম");

    // 3. Multiple published breaking articles (en & bn)
    const multiEnMarkup = renderToStaticMarkup(
      BreakingNewsBar({
        locale: "en",
        items: [
          baseItem,
          {
            ...baseItem,
            id: "b2",
            slug: "breaking-story-two",
            title: "Second Breaking Story",
          },
        ],
      }),
    );
    expect(multiEnMarkup).toContain("Breaking English Headline");
    expect(multiEnMarkup).toContain("Second Breaking Story");
    expect(multiEnMarkup).toContain("/en/news/breaking-story-two");

    const multiBnMarkup = renderToStaticMarkup(
      BreakingNewsBar({
        locale: "bn",
        items: [
          {
            ...baseItem,
            slug: "bangla-breaking-one",
            title: "প্রথম ব্রেকিং সংবাদ",
          },
          {
            ...baseItem,
            id: "b2",
            slug: "bangla-breaking-two",
            title: "দ্বিতীয় ব্রেকিং সংবাদ",
          },
        ],
      }),
    );
    expect(multiBnMarkup).toContain("প্রথম ব্রেকিং সংবাদ");
    expect(multiBnMarkup).toContain("দ্বিতীয় ব্রেকিং সংবাদ");
    expect(multiBnMarkup).toContain("/bn/news/bangla-breaking-two");
  });
});
