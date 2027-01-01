import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockGetAuthenticatedUser,
  mockRequireAuthenticatedUser,
  mockConnectToDatabase,
  mockFindNewsPaginated,
  mockRecordAuditLog,
  mockNewsCreate,
  mockNewsFindById,
  mockCategoryExists,
  mockAuthorExists,
  mockCategoryUpsert,
  mockAuthorUpsert,
  mockNewsUpsert,
  mockUserFindOne,
} = vi.hoisted(() => ({
  mockGetAuthenticatedUser: vi.fn(),
  mockRequireAuthenticatedUser: vi.fn(),
  mockConnectToDatabase: vi.fn(),
  mockFindNewsPaginated: vi.fn(),
  mockRecordAuditLog: vi.fn(),
  mockNewsCreate: vi.fn(),
  mockNewsFindById: vi.fn(),
  mockCategoryExists: vi.fn(),
  mockAuthorExists: vi.fn(),
  mockCategoryUpsert: vi.fn(),
  mockAuthorUpsert: vi.fn(),
  mockNewsUpsert: vi.fn(),
  mockUserFindOne: vi.fn(),
}));

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: mockConnectToDatabase,
  disconnectFromDatabase: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({
  getAuthenticatedUser: mockGetAuthenticatedUser,
  requireAuthenticatedUser: mockRequireAuthenticatedUser,
}));

vi.mock("@/repositories/news.repository", () => ({
  findNewsPaginated: mockFindNewsPaginated,
}));

vi.mock("@/services/audit.service", () => ({
  recordAuditLog: mockRecordAuditLog,
}));

vi.mock("@/models/NewsRevision", () => ({
  NewsRevisionModel: {
    findOne: vi.fn().mockReturnValue({
      sort: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(null),
        }),
      }),
    }),
    countDocuments: vi.fn().mockResolvedValue(0),
    create: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock("@/models/Category", () => ({
  CategoryModel: {
    exists: mockCategoryExists,
    findOneAndUpdate: mockCategoryUpsert,
  },
}));

vi.mock("@/models/Author", () => ({
  AuthorModel: {
    exists: mockAuthorExists,
    findOneAndUpdate: mockAuthorUpsert,
  },
}));

vi.mock("@/models/User", () => ({
  UserModel: {
    findOne: mockUserFindOne,
  },
}));

vi.mock("@/models/News", () => ({
  NewsModel: {
    create: mockNewsCreate,
    findById: mockNewsFindById,
    findOneAndUpdate: mockNewsUpsert,
  },
}));

import { GET as getMe } from "@/app/api/auth/me/route";
import { POST as approveNews } from "@/app/api/news/[id]/approve/route";
import { POST as publishNews } from "@/app/api/news/[id]/publish/route";
import { POST as submitNews } from "@/app/api/news/[id]/submit/route";
import { GET as getNews, POST as createNews } from "@/app/api/news/route";
import { seedDemonstrationContent } from "@/lib/db/seed";
import { AppError } from "@/lib/security/errors";
import type { AuthUser } from "@/types/backend";

const journalistId = new mongoose.Types.ObjectId().toString();
const editorId = new mongoose.Types.ObjectId().toString();
const categoryId = new mongoose.Types.ObjectId().toString();
const authorId = new mongoose.Types.ObjectId().toString();
const articleId = new mongoose.Types.ObjectId().toString();

const journalist: AuthUser = {
  id: journalistId,
  name: "Journalist",
  email: "j@newsora.example",
  role: "JOURNALIST",
  status: "ACTIVE",
};

const editor: AuthUser = {
  id: editorId,
  name: "Editor",
  email: "e@newsora.example",
  role: "EDITOR",
  status: "ACTIVE",
};

describe("API Routes, Workflow & Seed Idempotency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnectToDatabase.mockResolvedValue({});
    mockRecordAuditLog.mockResolvedValue({});
  });

  it("rejects unauthenticated GET /api/auth/me and POST /api/news with 401", async () => {
    mockGetAuthenticatedUser.mockResolvedValue(null);
    const meRes = await getMe();
    expect(meRes.status).toBe(401);

    mockRequireAuthenticatedUser.mockRejectedValue(
      new AppError(401, "UNAUTHORIZED", "Authentication required."),
    );
    const createRes = await createNews(
      new Request("http://localhost:3000/api/news", {
        method: "POST",
        body: JSON.stringify({}),
      }),
    );
    expect(createRes.status).toBe(401);
  });

  it("enforces public-only published filter on GET /api/news for unauthenticated requests", async () => {
    mockGetAuthenticatedUser.mockResolvedValue(null);
    mockFindNewsPaginated.mockResolvedValue({
      data: [],
      pagination: { page: 1, limit: 12, total: 0, totalPages: 1 },
    });

    const res = await getNews(
      new Request("http://localhost:3000/api/news?status=DRAFT&locale=bn"),
    );
    expect(res.status).toBe(200);
    expect(mockFindNewsPaginated).toHaveBeenCalledWith(
      expect.objectContaining({
        publicOnly: true,
        locale: "bn",
      }),
    );

    // Authenticated editorial users requesting All Statuses (no status param) receive publicOnly: false
    mockGetAuthenticatedUser.mockResolvedValue(editor);
    await getNews(new Request("http://localhost:3000/api/news?page=1&limit=10"));
    expect(mockFindNewsPaginated).toHaveBeenLastCalledWith(
      expect.objectContaining({
        publicOnly: false,
      }),
    );
  });

  it("runs full journalist draft -> submit -> editor approve -> publish workflow and blocks journalist publish", async () => {
    mockRequireAuthenticatedUser.mockResolvedValue(journalist);
    mockCategoryExists.mockResolvedValue({ _id: categoryId });
    mockAuthorExists.mockResolvedValue({ _id: authorId });

    const createdDoc = {
      _id: articleId,
      translationKey: "test-story",
      status: "DRAFT",
      toJSON: () => ({ id: articleId, status: "DRAFT" }),
    };
    mockNewsCreate.mockResolvedValue(createdDoc);

    const postRes = await createNews(
      new Request("http://localhost:3000/api/news", {
        method: "POST",
        body: JSON.stringify({
          title: { en: "Test Story", bn: "পরীক্ষা" },
          slug: { en: "test-story", bn: "porikkha" },
          excerpt: { en: "Summary", bn: "সারসংক্ষেপ" },
          content: { en: "Body", bn: "বিস্তারিত" },
          featuredImage: "/images/news/lead-infrastructure.svg",
          category: categoryId,
          author: authorId,
          translationKey: "test-story",
        }),
      }),
    );
    expect(postRes.status).toBe(201);

    const mutableArticle = {
      _id: articleId,
      createdBy: journalistId,
      status: "DRAFT",
      reviewStatus: "NOT_SUBMITTED",
      reviewHistory: [] as unknown[],
      rejectionReason: undefined as string | undefined,
      publishedAt: undefined as Date | undefined,
      save: vi.fn().mockResolvedValue(true),
      toJSON() {
        return {
          id: articleId,
          status: this.status,
          reviewStatus: this.reviewStatus,
        };
      },
    };
    mockNewsFindById.mockResolvedValue(mutableArticle);

    // Journalist submits draft -> PENDING_REVIEW
    const submitRes = await submitNews(
      new Request(`http://localhost:3000/api/news/${articleId}/submit`, {
        method: "POST",
      }),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(submitRes.status).toBe(200);
    expect(mutableArticle.status).toBe("PENDING_REVIEW");

    // Journalist attempts to publish -> 403 FORBIDDEN
    const forbiddenPublish = await publishNews(
      new Request(`http://localhost:3000/api/news/${articleId}/publish`, {
        method: "POST",
      }),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(forbiddenPublish.status).toBe(403);

    // Editor approves -> APPROVED
    mockRequireAuthenticatedUser.mockResolvedValue(editor);
    const approveRes = await approveNews(
      new Request(`http://localhost:3000/api/news/${articleId}/approve`, {
        method: "POST",
      }),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(approveRes.status).toBe(200);
    expect(mutableArticle.status).toBe("APPROVED");

    // Editor publishes -> PUBLISHED
    const publishRes = await publishNews(
      new Request(`http://localhost:3000/api/news/${articleId}/publish`, {
        method: "POST",
      }),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(publishRes.status).toBe(200);
    expect(mutableArticle.status).toBe("PUBLISHED");
    expect(mutableArticle.publishedAt).toBeInstanceOf(Date);
  });

  it("executes seedDemonstrationContent idempotently using upserts", async () => {
    mockUserFindOne.mockResolvedValue({ _id: editorId, role: "SUPER_ADMIN" });
    mockCategoryUpsert.mockImplementation(async (query) => ({
      _id: `cat-${query["slug.en"]}`,
    }));
    mockAuthorUpsert.mockImplementation(async (query) => ({
      _id: `auth-${query["slug.en"]}`,
    }));
    mockNewsUpsert.mockResolvedValue({ _id: "news-1" });

    const first = await seedDemonstrationContent();
    const second = await seedDemonstrationContent();

    expect(first.categories).toBe(8);
    expect(first.authors).toBe(9);
    expect(first.articlesProcessed).toBe(23);
    expect(second.articlesProcessed).toBe(23);
    expect(mockNewsUpsert).toHaveBeenCalledTimes(46);
  });

  it("supports pagination, empty results, and all-status filtering on GET /api/news for authenticated editors", async () => {
    mockGetAuthenticatedUser.mockResolvedValue(editor);
    mockFindNewsPaginated.mockResolvedValue({
      data: [],
      pagination: { page: 2, limit: 10, total: 0, totalPages: 1 },
    });

    const emptyRes = await getNews(
      new Request("http://localhost:3000/api/news?page=2&limit=10&sort=oldest"),
    );
    expect(emptyRes.status).toBe(200);
    const emptyBody = await emptyRes.json();
    expect(emptyBody.data).toEqual([]);
    expect(emptyBody.pagination).toEqual({
      page: 2,
      limit: 10,
      total: 0,
      totalPages: 1,
    });
    expect(mockFindNewsPaginated).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 2,
        limit: 10,
        sort: "oldest",
        publicOnly: false,
      }),
    );

    const statuses = [
      "DRAFT",
      "PENDING_REVIEW",
      "APPROVED",
      "PUBLISHED",
      "REJECTED",
      "SCHEDULED",
      "ARCHIVED",
    ] as const;

    for (const status of statuses) {
      const res = await getNews(
        new Request(`http://localhost:3000/api/news?page=1&limit=10&status=${status}`),
      );
      expect(res.status).toBe(200);
      expect(mockFindNewsPaginated).toHaveBeenLastCalledWith(
        expect.objectContaining({
          status,
          publicOnly: status === "PUBLISHED",
        }),
      );
    }
  });
});
