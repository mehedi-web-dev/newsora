import mongoose from "mongoose";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  mockConnectToDatabase,
  mockRequireAuthenticatedUser,
  mockRecordAuditLog,
  mockRevalidatePublicContent,
  mockNewsFindById,
  mockCategoryExists,
  mockAuthorExists,
  mockRevisionFindOne,
  mockRevisionFind,
  mockRevisionCreate,
  mockRevisionCountDocuments,
} = vi.hoisted(() => ({
  mockConnectToDatabase: vi.fn(),
  mockRequireAuthenticatedUser: vi.fn(),
  mockRecordAuditLog: vi.fn(),
  mockRevalidatePublicContent: vi.fn(),
  mockNewsFindById: vi.fn(),
  mockCategoryExists: vi.fn(),
  mockAuthorExists: vi.fn(),
  mockRevisionFindOne: vi.fn(),
  mockRevisionFind: vi.fn(),
  mockRevisionCreate: vi.fn(),
  mockRevisionCountDocuments: vi.fn(),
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

vi.mock("@/lib/cache/revalidate", () => ({
  revalidatePublicContent: mockRevalidatePublicContent,
}));

vi.mock("@/models/News", () => ({
  NewsModel: {
    findById: mockNewsFindById,
  },
}));

vi.mock("@/models/Category", () => ({
  CategoryModel: {
    exists: mockCategoryExists,
  },
}));

vi.mock("@/models/Author", () => ({
  AuthorModel: {
    exists: mockAuthorExists,
  },
}));

vi.mock("@/models/NewsRevision", () => ({
  NewsRevisionModel: {
    findOne: mockRevisionFindOne,
    find: mockRevisionFind,
    create: mockRevisionCreate,
    countDocuments: mockRevisionCountDocuments,
  },
}));

import { GET as getRevisionDetail } from "@/app/api/news/[id]/revisions/[revisionId]/route";
import { POST as restoreRevisionRoute } from "@/app/api/news/[id]/revisions/[revisionId]/restore/route";
import { GET as listRevisionsRoute } from "@/app/api/news/[id]/revisions/route";
import { canRestoreRevision, canViewRevisions } from "@/lib/permissions/rbac";
import {
  computeSnapshotDiffSummary,
  createInitialRevision,
  extractArticleSnapshot,
  recordRevisionOnUpdate,
  restoreArticleRevision,
} from "@/services/revision.service";
import type { AuthUser } from "@/types/backend";

const articleId = new mongoose.Types.ObjectId().toString();
const otherArticleId = new mongoose.Types.ObjectId().toString();
const revisionId = new mongoose.Types.ObjectId().toString();
const categoryId = new mongoose.Types.ObjectId().toString();
const authorId = new mongoose.Types.ObjectId().toString();
const journalistId = new mongoose.Types.ObjectId().toString();
const otherJournalistId = new mongoose.Types.ObjectId().toString();
const editorId = new mongoose.Types.ObjectId().toString();

const journalist: AuthUser = {
  id: journalistId,
  name: "Journalist One",
  email: "j1@newsora.example",
  role: "JOURNALIST",
  status: "ACTIVE",
};

const otherJournalist: AuthUser = {
  id: otherJournalistId,
  name: "Journalist Two",
  email: "j2@newsora.example",
  role: "JOURNALIST",
  status: "ACTIVE",
};

const editor: AuthUser = {
  id: editorId,
  name: "Chief Editor",
  email: "editor@newsora.example",
  role: "EDITOR",
  status: "ACTIVE",
};

function makeSnapshot(overrides: Record<string, unknown> = {}) {
  return extractArticleSnapshot({
    title: { en: "Original EN Title", bn: "মূল বাংলা শিরোনাম" },
    slug: { en: "original-en-title", bn: "mul-bangla-shironam" },
    excerpt: { en: "EN summary", bn: "বাংলা সারসংক্ষেপ" },
    content: { en: "<p>EN body</p>", bn: "<p>বাংলা বিস্তারিত</p>" },
    featuredImage: "/images/news/national-grid.svg",
    imageCaption: { en: "EN caption", bn: "বাংলা ক্যাপশন" },
    category: categoryId,
    author: authorId,
    tags: ["National"],
    translationKey: "original-story",
    isFeatured: false,
    isBreaking: false,
    seo: {
      metaTitle: { en: "SEO EN", bn: "এসইও বাংলা" },
      metaDescription: { en: "Desc EN", bn: "বিবরণ বাংলা" },
    },
    status: "DRAFT",
    ...overrides,
  });
}

describe("Phase 12A Article Revision History", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConnectToDatabase.mockResolvedValue({});
    mockRecordAuditLog.mockResolvedValue({});
  });

  it("creates initial revision #1 and preserves bilingual content", async () => {
    const snap = makeSnapshot();
    mockRevisionFindOne.mockReturnValueOnce({
      sort: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(null),
        }),
      }),
    });
    mockRevisionCreate.mockImplementation(async (doc) => ({
      ...doc,
      _id: revisionId,
      toJSON: () => ({ ...doc, id: revisionId }),
    }));

    const created = await createInitialRevision(articleId, snap, journalist);
    expect(created.revisionNumber).toBe(1);
    expect(created.isInitial).toBe(true);
    expect(created.snapshot.title.bn).toBe("মূল বাংলা শিরোনাম");
    expect(created.snapshot.title.en).toBe("Original EN Title");
    expect(created.snapshot.content.bn).toBe("<p>বাংলা বিস্তারিত</p>");
  });

  it("prevents duplicate revisions when no editorial fields changed and increments numbering on real edits", async () => {
    const snap1 = makeSnapshot();
    const diffSame = computeSnapshotDiffSummary(snap1, makeSnapshot());
    expect(diffSame.changed).toBe(false);

    const noOp = await recordRevisionOnUpdate({
      articleId,
      beforeSnapshot: snap1,
      afterSnapshot: makeSnapshot(),
      user: journalist,
    });
    expect(noOp).toBeNull();
    expect(mockRevisionCreate).not.toHaveBeenCalled();

    const snap2 = makeSnapshot({
      title: { en: "Updated EN Title", bn: "মূল বাংলা শিরোনাম" },
      isBreaking: true,
    });
    mockRevisionCountDocuments.mockResolvedValueOnce(1);
    mockRevisionFindOne.mockReturnValueOnce({
      sort: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({ revisionNumber: 1 }),
        }),
      }),
    });
    mockRevisionCreate.mockImplementation(async (doc) => ({
      ...doc,
      _id: revisionId,
    }));

    const rev2 = await recordRevisionOnUpdate({
      articleId,
      beforeSnapshot: snap1,
      afterSnapshot: snap2,
      user: editor,
      reason: "Clarified headline",
    });

    expect(rev2?.revisionNumber).toBe(2);
    expect(rev2?.changeSummary).toContain("EN title");
    expect(rev2?.changeSummary).toContain("breaking news flag");
    expect(rev2?.reason).toBe("Clarified headline");
  });

  it("enforces RBAC for viewing and restoring revisions", async () => {
    expect(canViewRevisions(editor, { createdBy: journalistId })).toBe(true);
    expect(canViewRevisions(journalist, { createdBy: journalistId })).toBe(true);
    expect(canViewRevisions(otherJournalist, { createdBy: journalistId })).toBe(false);
    expect(
      canRestoreRevision(journalist, { createdBy: journalistId, status: "PUBLISHED" }),
    ).toBe(false);
    expect(
      canRestoreRevision(journalist, { createdBy: journalistId, status: "REJECTED" }),
    ).toBe(true);

    mockRequireAuthenticatedUser.mockResolvedValue(otherJournalist);
    mockNewsFindById.mockReturnValueOnce({
      select: vi.fn().mockReturnValue({
        lean: vi.fn().mockResolvedValue({ createdBy: journalistId, status: "DRAFT" }),
      }),
    });

    const res = await listRevisionsRoute(
      new Request(`http://localhost:3000/api/news/${articleId}/revisions`),
      { params: Promise.resolve({ id: articleId }) },
    );
    expect(res.status).toBe(403);
  });

  it("rejects invalid IDs and prevents cross-article revision access", async () => {
    mockRequireAuthenticatedUser.mockResolvedValue(editor);

    const invalidRes = await getRevisionDetail(
      new Request(`http://localhost:3000/api/news/bad-id/revisions/${revisionId}`),
      { params: Promise.resolve({ id: "bad-id", revisionId }) },
    );
    expect(invalidRes.status).toBe(400);

    // Revision belongs to another article -> findOne({ _id: revisionId, articleId: otherArticleId }) returns null -> 404
    mockNewsFindById.mockReturnValueOnce({
      lean: vi.fn().mockResolvedValue({
        _id: otherArticleId,
        createdBy: journalistId,
        status: "DRAFT",
        featuredImage: "/images/news/national-grid.svg",
        category: categoryId,
        author: authorId,
        translationKey: "other-story",
      }),
    });
    mockRevisionFindOne.mockReturnValueOnce({
      populate: vi.fn().mockReturnValue({
        populate: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue(null),
        }),
      }),
    });

    const crossRes = await getRevisionDetail(
      new Request(`http://localhost:3000/api/news/${otherArticleId}/revisions/${revisionId}`),
      { params: Promise.resolve({ id: otherArticleId, revisionId }) },
    );
    expect(crossRes.status).toBe(404);
  });

  it("restores a previous revision safely without overwriting history, resets REJECTED to DRAFT, and records AuditLog", async () => {
    const mutableArticle = {
      _id: articleId,
      createdBy: journalistId,
      status: "REJECTED" as const,
      reviewStatus: "REJECTED" as const,
      rejectionReason: "Needs clearer source",
      reviewHistory: [] as unknown[],
      title: { en: "Current Rejected Title", bn: "বর্তমান শিরোনাম" },
      slug: { en: "current-title", bn: "bortoman-shironam" },
      excerpt: { en: "Current", bn: "বর্তমান" },
      content: { en: "<p>Current</p>", bn: "<p>বর্তমান</p>" },
      featuredImage: "/images/news/national-grid.svg",
      imageCaption: { en: "Cap", bn: "ক্যাপ" },
      category: categoryId,
      author: authorId,
      tags: ["National"],
      translationKey: "story-1",
      availableLocales: ["bn", "en"] as ("bn" | "en")[],
      isFeatured: false,
      isBreaking: false,
      seo: {},
      set(field: string, val: unknown) {
        (this as Record<string, unknown>)[field] = val;
      },
      save: vi.fn().mockResolvedValue(undefined),
      toJSON() {
        return {
          id: articleId,
          status: this.status,
          title: this.title,
          isBreaking: this.isBreaking,
        };
      },
    };

    const rev1Snapshot = makeSnapshot({
      title: { en: "Restored Rev 1 Title", bn: "পুনরুদ্ধার শিরোনাম" },
      isBreaking: true,
      status: "PUBLISHED", // Even if rev1 was once PUBLISHED, restoring onto REJECTED must NOT bypass approval!
    });

    mockNewsFindById.mockResolvedValueOnce(mutableArticle);
    mockRevisionFindOne
      .mockReturnValueOnce({
        lean: vi.fn().mockResolvedValue({
          _id: revisionId,
          articleId,
          revisionNumber: 1,
          snapshot: rev1Snapshot,
        }),
      })
      .mockReturnValueOnce({
        sort: vi.fn().mockReturnValue({
          lean: vi.fn().mockResolvedValue({
            revisionNumber: 2,
            snapshot: makeSnapshot({
              title: { en: "Older Stored Title", bn: "পুরনো শিরোনাম" },
            }),
          }),
        }),
      })
      .mockReturnValueOnce({
        sort: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue({ revisionNumber: 2 }),
          }),
        }),
      })
      .mockReturnValueOnce({
        sort: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            lean: vi.fn().mockResolvedValue({ revisionNumber: 3 }),
          }),
        }),
      });

    mockCategoryExists.mockResolvedValueOnce({ _id: categoryId });
    mockAuthorExists.mockResolvedValueOnce({ _id: authorId });
    mockRevisionCreate.mockImplementation(async (doc) => ({
      ...doc,
      _id: new mongoose.Types.ObjectId().toString(),
      toJSON: () => ({ ...doc }),
    }));

    const result = await restoreArticleRevision(
      articleId,
      revisionId,
      journalist,
      "Revert to initial approved draft wording",
    );

    // Current state preserved as #3, restored state created as #4
    expect(mockRevisionCreate).toHaveBeenCalledTimes(2);
    expect(result.revision.revisionNumber).toBe(4);
    expect(result.revision.changeSummary).toBe("Restored from revision #1");
    expect(mutableArticle.title.en).toBe("Restored Rev 1 Title");
    expect(mutableArticle.title.bn).toBe("পুনরুদ্ধার শিরোনাম");
    expect(mutableArticle.isBreaking).toBe(true);
    // Must reset REJECTED -> DRAFT and never bypass approval to PUBLISHED
    expect(mutableArticle.status).toBe("DRAFT");
    expect(mutableArticle.reviewStatus).toBe("NOT_SUBMITTED");
    expect(mockRecordAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "NEWS_REVISION_RESTORE",
        resourceType: "NEWS",
        resourceId: articleId,
      }),
    );

    // Also verify POST restore route rejects unauthenticated/invalid requests
    mockRequireAuthenticatedUser.mockResolvedValue(editor);
    const badRoute = await restoreRevisionRoute(
      new Request(`http://localhost:3000/api/news/${articleId}/revisions/bad-id/restore`, {
        method: "POST",
      }),
      { params: Promise.resolve({ id: articleId, revisionId: "bad-id" }) },
    );
    expect(badRoute.status).toBe(400);
  });
});
