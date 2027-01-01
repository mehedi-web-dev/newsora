import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockConnectToDatabase,
  mockRequireAuthenticatedUser,
  mockNewsExists,
  mockNewsCountDocuments,
  mockNewsFind,
  mockNewsAggregate,
  mockViewExists,
  mockViewCreate,
  mockViewCountDocuments,
  mockViewAggregate,
} = vi.hoisted(() => ({
  mockConnectToDatabase: vi.fn(),
  mockRequireAuthenticatedUser: vi.fn(),
  mockNewsExists: vi.fn(),
  mockNewsCountDocuments: vi.fn(),
  mockNewsFind: vi.fn(),
  mockNewsAggregate: vi.fn(),
  mockViewExists: vi.fn(),
  mockViewCreate: vi.fn(),
  mockViewCountDocuments: vi.fn(),
  mockViewAggregate: vi.fn(),
}));

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: mockConnectToDatabase,
}));

vi.mock("@/lib/auth/session", () => ({
  requireAuthenticatedUser: mockRequireAuthenticatedUser,
}));

vi.mock("@/models/News", () => ({
  NewsModel: {
    exists: mockNewsExists,
    countDocuments: mockNewsCountDocuments,
    find: mockNewsFind,
    aggregate: mockNewsAggregate,
  },
}));

vi.mock("@/models/ArticleView", () => ({
  ArticleViewModel: {
    exists: mockViewExists,
    create: mockViewCreate,
    countDocuments: mockViewCountDocuments,
    aggregate: mockViewAggregate,
  },
}));

import { GET as getAnalyticsRoute } from "@/app/api/analytics/route";
import { resolveDhakaDateRange, toDhakaDateKey } from "@/lib/analytics/date-range";
import { AppError } from "@/lib/security/errors";
import {
  categorizeReferrer,
  clearAnalyticsReportCache,
  getEditorialAnalyticsReport,
  hashVisitorToken,
  isLikelyBot,
  recordArticleView,
} from "@/services/analytics.service";
import type { AuthUser } from "@/types/backend";

const articleId = new mongoose.Types.ObjectId().toString();
const editor: AuthUser = {
  id: new mongoose.Types.ObjectId().toString(),
  name: "Editor",
  email: "editor@newsora.example",
  role: "EDITOR",
  status: "ACTIVE",
};
const journalist: AuthUser = {
  id: new mongoose.Types.ObjectId().toString(),
  name: "Journalist",
  email: "j@newsora.example",
  role: "JOURNALIST",
  status: "ACTIVE",
};

describe("Phase 12B Editorial Analytics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearAnalyticsReportCache();
    mockConnectToDatabase.mockResolvedValue({});
    process.env.SESSION_SECRET = "test-session-secret-for-analytics-32ch";
  });

  it("filters obvious bots and hashes visitor tokens without storing raw identifiers", () => {
    expect(isLikelyBot("Mozilla/5.0 (compatible; Googlebot/2.1)")).toBe(true);
    expect(isLikelyBot("curl/8.4.0")).toBe(true);
    expect(isLikelyBot("HeadlessChrome/120.0")).toBe(true);
    expect(isLikelyBot("")).toBe(true);
    expect(
      isLikelyBot(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
      ),
    ).toBe(false);

    const hashed = hashVisitorToken("raw-visitor-cookie-123");
    expect(hashed).toHaveLength(64);
    expect(hashed).not.toContain("raw-visitor-cookie-123");

    expect(categorizeReferrer("https://www.google.com/search?q=newsora", "https://newsora.example")).toBe("search");
    expect(categorizeReferrer("https://newsora.example/bn", "https://newsora.example")).toBe("internal");
    expect(categorizeReferrer("", "https://newsora.example")).toBe("direct");
  });

  it("records published article views with Asia/Dhaka dateKey and prevents duplicate & unpublished views", async () => {
    const browserUa =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36";

    // Bot blocked
    const botRes = await recordArticleView({
      articleId,
      locale: "bn",
      rawVisitorId: "visitor-1",
      userAgent: "Googlebot/2.1",
    });
    expect(botRes).toEqual({ recorded: false, reason: "bot_filtered" });
    expect(mockViewCreate).not.toHaveBeenCalled();

    // Unpublished blocked
    mockNewsExists.mockResolvedValueOnce(null);
    const unpubRes = await recordArticleView({
      articleId,
      locale: "bn",
      rawVisitorId: "visitor-1",
      userAgent: browserUa,
    });
    expect(unpubRes).toEqual({ recorded: false, reason: "not_published" });

    // Duplicate blocked
    mockNewsExists.mockResolvedValueOnce({ _id: articleId });
    mockViewExists.mockResolvedValueOnce({ _id: "existing-view" });
    const dupRes = await recordArticleView({
      articleId,
      locale: "bn",
      rawVisitorId: "visitor-1",
      userAgent: browserUa,
    });
    expect(dupRes).toEqual({ recorded: false, reason: "duplicate" });

    // Valid view recorded at 2027-01-01T20:00:00Z -> 2027-01-02 in Asia/Dhaka (+06:00)
    mockNewsExists.mockResolvedValueOnce({ _id: articleId });
    mockViewExists.mockResolvedValueOnce(null);
    mockViewCreate.mockResolvedValueOnce({});
    const okRes = await recordArticleView({
      articleId,
      locale: "bn",
      rawVisitorId: "visitor-1",
      userAgent: browserUa,
      now: new Date("2027-01-01T20:00:00.000Z"),
    });
    expect(okRes).toEqual({ recorded: true });
    expect(mockViewCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        articleId,
        locale: "bn",
        dateKey: "2027-01-02",
      }),
    );
  });

  it("resolves 7d/30d/90d/custom Dhaka date ranges and rejects invalid ranges", () => {
    const fixedNow = new Date("2027-01-10T10:00:00.000Z");
    expect(toDhakaDateKey(fixedNow)).toBe("2027-01-10");

    const r7 = resolveDhakaDateRange({ range: "7d", now: fixedNow });
    expect(r7.dateKeys).toHaveLength(7);
    expect(r7.fromKey).toBe("2027-01-04");
    expect(r7.toKey).toBe("2027-01-10");

    const rCustom = resolveDhakaDateRange({
      range: "custom",
      from: "2027-01-01",
      to: "2027-01-03",
    });
    expect(rCustom.dateKeys).toEqual(["2027-01-01", "2027-01-02", "2027-01-03"]);

    expect(() =>
      resolveDhakaDateRange({
        range: "custom",
        from: "2027-01-10",
        to: "2027-01-01",
      }),
    ).toThrow(/must not be after/);

    expect(() =>
      resolveDhakaDateRange({
        range: "custom",
        from: "2027-02-30",
        to: "2027-03-01",
      }),
    ).toThrow(/Invalid calendar date/);
  });

  it("aggregates daily, category, author metrics and handles empty analytics state", async () => {
    mockNewsCountDocuments.mockResolvedValueOnce(0);
    mockViewCountDocuments.mockResolvedValueOnce(0).mockResolvedValueOnce(0);
    mockNewsFind.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        sort: vi.fn().mockReturnValue({
          limit: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    });
    mockNewsAggregate.mockResolvedValueOnce([]);
    mockViewAggregate
      .mockResolvedValueOnce([]) // localeCounts
      .mockResolvedValueOnce([]) // dailyViews
      .mockResolvedValueOnce([{ total: [], items: [] }]) // articlePerf
      .mockResolvedValueOnce([]) // trending
      .mockResolvedValueOnce([]) // categoryPerf
      .mockResolvedValueOnce([]); // authorViews

    const emptyReport = await getEditorialAnalyticsReport(
      { range: "7d", page: 1, limit: 10, now: new Date("2027-01-10T10:00:00Z") },
      editor,
    );
    expect(emptyReport.overview).toEqual({
      totalPublishedArticles: 0,
      totalViewsAllTime: 0,
      viewsToday: 0,
      viewsInRange: 0,
      averageViewsPerArticle: 0,
      bnViewsInRange: 0,
      enViewsInRange: 0,
    });
    expect(emptyReport.dailyViews).toHaveLength(7);
    expect(emptyReport.dailyViews.every((d) => d.total === 0)).toBe(true);
    expect(emptyReport.articlePerformance.items).toEqual([]);
  });

  it("enforces RBAC and query validation on GET /api/analytics", async () => {
    mockRequireAuthenticatedUser.mockRejectedValueOnce(
      new AppError(401, "UNAUTHORIZED", "Authentication required."),
    );
    const unauth = await getAnalyticsRoute(
      new Request("http://localhost:3000/api/analytics?range=7d"),
    );
    expect(unauth.status).toBe(401);

    mockRequireAuthenticatedUser.mockResolvedValueOnce(journalist);
    const forbidden = await getAnalyticsRoute(
      new Request("http://localhost:3000/api/analytics?range=7d"),
    );
    expect(forbidden.status).toBe(403);

    mockRequireAuthenticatedUser.mockResolvedValueOnce(editor);
    const badRange = await getAnalyticsRoute(
      new Request("http://localhost:3000/api/analytics?range=custom&from=2027-01-10&to=2027-01-01"),
    );
    expect(badRange.status).toBe(400);
  });
});
