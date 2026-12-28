import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockConnectToDatabase,
  mockRevalidatePath,
  mockNewsFind,
  mockNewsFindOne,
  mockNewsCountDocuments,
  mockCategoryFindOne,
  mockAuthorFind,
  mockAuthorFindOne,
} = vi.hoisted(() => ({
  mockConnectToDatabase: vi.fn(),
  mockRevalidatePath: vi.fn(),
  mockNewsFind: vi.fn(),
  mockNewsFindOne: vi.fn(),
  mockNewsCountDocuments: vi.fn(),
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
import sitemap from "@/app/sitemap";
import { revalidatePublicContent } from "@/lib/cache/revalidate";
import { resolveContentSource } from "@/lib/data-access/news-provider";
import { isDemoFallbackEnabled } from "@/lib/db/env";
import {
  findPublicArticles,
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

    const entries = await sitemap();
    expect(entries.some((e) => e.url.endsWith("/bn/news/live-bn"))).toBe(true);
    expect(entries.some((e) => e.url.endsWith("/en/news/live-en"))).toBe(true);

    if (prevMongo !== undefined) process.env.MONGODB_URI = prevMongo;
    else delete process.env.MONGODB_URI;
  });
});
