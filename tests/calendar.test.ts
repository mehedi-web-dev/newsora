import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockConnectToDatabase,
  mockRequireAuthenticatedUser,
  mockNewsFind,
  mockNewsFindById,
  mockRecordAuditLog,
} = vi.hoisted(() => ({
  mockConnectToDatabase: vi.fn(),
  mockRequireAuthenticatedUser: vi.fn(),
  mockNewsFind: vi.fn(),
  mockNewsFindById: vi.fn(),
  mockRecordAuditLog: vi.fn(),
}));

vi.mock("@/lib/db/mongoose", () => ({
  connectToDatabase: mockConnectToDatabase,
}));

vi.mock("@/lib/auth/session", () => ({
  requireAuthenticatedUser: mockRequireAuthenticatedUser,
}));

vi.mock("@/services/audit.service", () => ({
  recordAuditLog: mockRecordAuditLog,
}));

vi.mock("@/models/Author", () => ({ AuthorModel: {} }));
vi.mock("@/models/Category", () => ({ CategoryModel: {} }));

vi.mock("@/models/News", () => ({
  NewsModel: {
    find: mockNewsFind,
    findById: mockNewsFindById,
  },
}));

import { GET as getCalendarRoute } from "@/app/api/calendar/route";
import { POST as scheduleRoute } from "@/app/api/news/[id]/schedule/route";
import {
  dhakaDateTimeLocalToUtcIso,
  getMonthGrid,
  getWeekGrid,
  shiftDhakaDateKey,
  shiftDhakaMonth,
  utcIsoToDhakaDateTimeLocal,
  validateCalendarDateRange,
} from "@/lib/calendar/date-utils";
import { canTransitionArticleStatus } from "@/lib/permissions/rbac";
import { AppError } from "@/lib/security/errors";
import { getEditorialCalendarEvents } from "@/services/calendar.service";
import type { AuthUser } from "@/types/backend";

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

const authorId = new mongoose.Types.ObjectId().toString();
const categoryId = new mongoose.Types.ObjectId().toString();
const articleId = new mongoose.Types.ObjectId().toString();

function mockCalendarQueryResult(docs: unknown[]) {
  mockNewsFind.mockReturnValueOnce({
    select: vi.fn().mockReturnValue({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          sort: vi.fn().mockReturnValue({
            limit: vi.fn().mockReturnValue({
              lean: vi.fn().mockResolvedValue(docs),
            }),
          }),
        }),
      }),
    }),
  });
}

describe("Phase 12C Editorial Calendar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnectToDatabase.mockResolvedValue({});
    mockRecordAuditLog.mockResolvedValue({});
  });

  it("computes month and week grids and handles Asia/Dhaka timezone boundaries", () => {
    const month = getMonthGrid("2027-01-15");
    expect(month.year).toBe(2027);
    expect(month.month).toBe(1);
    expect(month.cells.length % 7).toBe(0);
    expect(shiftDhakaMonth("2027-01-15", 1)).toBe("2027-02-01");
    expect(shiftDhakaMonth("2027-01-15", -1)).toBe("2026-12-01");

    const week = getWeekGrid("2027-01-01");
    expect(week.cells).toHaveLength(7);
    expect(shiftDhakaDateKey("2027-01-01", 7)).toBe("2027-01-08");

    // 2027-01-02 00:30 in Asia/Dhaka (+06:00) == 2027-01-01T18:30:00.000Z
    const utcIso = dhakaDateTimeLocalToUtcIso("2027-01-02T00:30");
    expect(utcIso).toBe("2027-01-01T18:30:00.000Z");
    expect(utcIsoToDhakaDateTimeLocal("2027-01-01T18:30:00.000Z")).toBe(
      "2027-01-02T00:30",
    );

    // Invalid ranges rejected
    expect(() => validateCalendarDateRange("2027-02-10", "2027-02-01")).toThrow(
      /must not be after/,
    );
    expect(() => validateCalendarDateRange("2027-01-01", "2027-06-01")).toThrow(
      /cannot exceed 93 days/,
    );
  });

  it("returns all editorial calendar statuses mapped to Asia/Dhaka dates and supports empty state", async () => {
    mockCalendarQueryResult([
      {
        _id: new mongoose.Types.ObjectId(),
        title: { en: "Scheduled Story" },
        slug: { en: "scheduled-story" },
        status: "SCHEDULED",
        reviewStatus: "APPROVED",
        availableLocales: ["en"],
        author: { name: { en: "Desk" } },
        category: { name: { en: "National" } },
        scheduledAt: new Date("2027-01-01T20:00:00.000Z"), // 2027-01-02 02:00 BST
      },
      {
        _id: new mongoose.Types.ObjectId(),
        title: { bn: "প্রকাশিত সংবাদ" },
        slug: { bn: "prokashito" },
        status: "PUBLISHED",
        reviewStatus: "APPROVED",
        availableLocales: ["bn"],
        author: { name: { bn: "নিউজ ডেস্ক" } },
        category: { name: { bn: "জাতীয়" } },
        publishedAt: new Date("2027-01-01T10:00:00.000Z"),
      },
      {
        _id: new mongoose.Types.ObjectId(),
        title: { en: "Draft Story" },
        slug: { en: "draft-story" },
        status: "DRAFT",
        reviewStatus: "NOT_SUBMITTED",
        availableLocales: ["en"],
        updatedAt: new Date("2027-01-01T12:00:00.000Z"),
      },
    ]);

    const res = await getEditorialCalendarEvents(
      {
        from: "2027-01-01",
        to: "2027-01-07",
        author: authorId,
        category: categoryId,
        locale: "en",
        limit: 150,
      },
      editor,
    );

    expect(res.timezone).toBe("Asia/Dhaka");
    expect(res.total).toBe(3);
    expect(res.events[0].eventDateKey).toBe("2027-01-02");
    expect(res.events[0].dateSource).toBe("scheduledAt");
    expect(res.events[1].dateSource).toBe("publishedAt");
    expect(res.events[2].dateSource).toBe("updatedAt");

    // Empty calendar
    mockCalendarQueryResult([]);
    const empty = await getEditorialCalendarEvents(
      { from: "2027-01-01", to: "2027-01-07", limit: 150 },
      journalist,
    );
    expect(empty.total).toBe(0);
    expect(empty.events).toEqual([]);
  });

  it("supports rescheduling APPROVED/SCHEDULED articles while enforcing approval and future-date rules", async () => {
    expect(canTransitionArticleStatus("APPROVED", "schedule")).toBe(true);
    expect(canTransitionArticleStatus("SCHEDULED", "schedule")).toBe(true);
    expect(canTransitionArticleStatus("DRAFT", "schedule")).toBe(false);

    mockRequireAuthenticatedUser.mockResolvedValue(editor);
    const futureIso = new Date(Date.now() + 3600_000).toISOString();
    const mutableScheduled = {
      _id: articleId,
      createdBy: journalist.id,
      status: "SCHEDULED",
      reviewStatus: "APPROVED",
      reviewHistory: [] as unknown[],
      slug: { en: "sched" },
      save: vi.fn().mockResolvedValue(undefined),
      toJSON: () => ({ id: articleId, status: "SCHEDULED" }),
    };
    mockNewsFindById.mockResolvedValueOnce(mutableScheduled);

    const okRes = await scheduleRoute(
      new Request(`http://localhost:3000/api/news/${articleId}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: futureIso }),
      }),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(okRes.status).toBe(200);
    expect(mutableScheduled.status).toBe("SCHEDULED");

    // Past date rejected with 400
    mockNewsFindById.mockResolvedValueOnce(mutableScheduled);
    const pastRes = await scheduleRoute(
      new Request(`http://localhost:3000/api/news/${articleId}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduledAt: "2020-01-01T00:00:00.000Z" }),
      }),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(pastRes.status).toBe(400);
  });

  it("enforces authentication and date-range validation on GET /api/calendar", async () => {
    mockRequireAuthenticatedUser.mockRejectedValueOnce(
      new AppError(401, "UNAUTHORIZED", "Authentication required."),
    );
    const unauth = await getCalendarRoute(
      new Request("http://localhost:3000/api/calendar?from=2027-01-01&to=2027-01-07"),
    );
    expect(unauth.status).toBe(401);

    mockRequireAuthenticatedUser.mockResolvedValueOnce(editor);
    const badRange = await getCalendarRoute(
      new Request("http://localhost:3000/api/calendar?from=2027-01-10&to=2027-01-01"),
    );
    expect(badRange.status).toBe(400);
  });
});
