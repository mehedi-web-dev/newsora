import { revalidatePublicContent } from "@/lib/cache/revalidate";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canRestoreRevision, canViewRevisions } from "@/lib/permissions/rbac";
import { AppError } from "@/lib/security/errors";
import { AuthorModel } from "@/models/Author";
import { CategoryModel } from "@/models/Category";
import { NewsModel } from "@/models/News";
import { NewsRevisionModel } from "@/models/NewsRevision";
import { recordAuditLog } from "@/services/audit.service";
import type { ArticleStatus, AuthUser, LocalizedField } from "@/types/backend";

export interface RevisionSnapshotData {
  title: LocalizedField;
  slug: LocalizedField;
  excerpt: LocalizedField;
  content: LocalizedField;
  featuredImage: string;
  imageCaption: LocalizedField;
  category: string;
  author: string;
  tags: string[];
  translationKey: string;
  isFeatured: boolean;
  isBreaking: boolean;
  seo: {
    metaTitle: LocalizedField;
    metaDescription: LocalizedField;
    ogImage?: string;
  };
  status: ArticleStatus;
}

function norm(val?: string | null): string {
  return (val ?? "").trim();
}

function normalizeLocalized(field?: LocalizedField | null): LocalizedField {
  return {
    ...(norm(field?.bn) ? { bn: norm(field?.bn) } : {}),
    ...(norm(field?.en) ? { en: norm(field?.en) } : {}),
  };
}

export function extractArticleSnapshot(article: {
  title?: LocalizedField;
  slug?: LocalizedField;
  excerpt?: LocalizedField;
  content?: LocalizedField;
  featuredImage: string;
  imageCaption?: LocalizedField;
  category: unknown;
  author: unknown;
  tags?: string[];
  translationKey: string;
  isFeatured?: boolean;
  isBreaking?: boolean;
  seo?: {
    metaTitle?: LocalizedField;
    metaDescription?: LocalizedField;
    ogImage?: string;
  };
  status: ArticleStatus;
}): RevisionSnapshotData {
  return {
    title: normalizeLocalized(article.title),
    slug: normalizeLocalized(article.slug),
    excerpt: normalizeLocalized(article.excerpt),
    content: normalizeLocalized(article.content),
    featuredImage: norm(article.featuredImage),
    imageCaption: normalizeLocalized(article.imageCaption),
    category: String(article.category),
    author: String(article.author),
    tags: [...(article.tags ?? [])].map((t) => t.trim()).filter(Boolean),
    translationKey: norm(article.translationKey),
    isFeatured: Boolean(article.isFeatured),
    isBreaking: Boolean(article.isBreaking),
    seo: {
      metaTitle: normalizeLocalized(article.seo?.metaTitle),
      metaDescription: normalizeLocalized(article.seo?.metaDescription),
      ...(norm(article.seo?.ogImage) ? { ogImage: norm(article.seo?.ogImage) } : {}),
    },
    status: article.status,
  };
}

export function computeSnapshotDiffSummary(
  prev: RevisionSnapshotData,
  next: RevisionSnapshotData,
): { changed: boolean; summary: string } {
  const changes: string[] = [];

  if (norm(prev.title.en) !== norm(next.title.en)) changes.push("EN title");
  if (norm(prev.title.bn) !== norm(next.title.bn)) changes.push("BN title");
  if (norm(prev.slug.en) !== norm(next.slug.en) || norm(prev.slug.bn) !== norm(next.slug.bn)) {
    changes.push("slugs");
  }
  if (norm(prev.excerpt.en) !== norm(next.excerpt.en) || norm(prev.excerpt.bn) !== norm(next.excerpt.bn)) {
    changes.push("excerpt");
  }
  if (norm(prev.content.en) !== norm(next.content.en)) changes.push("EN content");
  if (norm(prev.content.bn) !== norm(next.content.bn)) changes.push("BN content");
  if (norm(prev.featuredImage) !== norm(next.featuredImage)) changes.push("featured image");
  if (
    norm(prev.imageCaption.en) !== norm(next.imageCaption.en) ||
    norm(prev.imageCaption.bn) !== norm(next.imageCaption.bn)
  ) {
    changes.push("image caption");
  }
  if (prev.category !== next.category) changes.push("category");
  if (prev.author !== next.author) changes.push("author");
  if (JSON.stringify(prev.tags) !== JSON.stringify(next.tags)) changes.push("tags");
  if (prev.translationKey !== next.translationKey) changes.push("translation key");
  if (prev.isFeatured !== next.isFeatured) changes.push("featured flag");
  if (prev.isBreaking !== next.isBreaking) changes.push("breaking news flag");
  if (
    norm(prev.seo.metaTitle.en) !== norm(next.seo.metaTitle.en) ||
    norm(prev.seo.metaTitle.bn) !== norm(next.seo.metaTitle.bn) ||
    norm(prev.seo.metaDescription.en) !== norm(next.seo.metaDescription.en) ||
    norm(prev.seo.metaDescription.bn) !== norm(next.seo.metaDescription.bn) ||
    norm(prev.seo.ogImage) !== norm(next.seo.ogImage)
  ) {
    changes.push("SEO metadata");
  }

  if (changes.length === 0) {
    return { changed: false, summary: "" };
  }

  const label =
    changes.length <= 4
      ? changes.join(", ")
      : `${changes.slice(0, 3).join(", ")} +${changes.length - 3} more`;
  return {
    changed: true,
    summary: `Updated ${label}`,
  };
}

async function createNextRevisionDoc(params: {
  articleId: string;
  snapshot: RevisionSnapshotData;
  user: AuthUser;
  changeSummary: string;
  isInitial?: boolean;
  reason?: string;
}) {
  const maxAttempts = 3;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const latest = await NewsRevisionModel.findOne({ articleId: params.articleId })
      .sort({ revisionNumber: -1 })
      .select("revisionNumber")
      .lean();
    const nextNumber = (latest?.revisionNumber ?? 0) + 1;

    try {
      return await NewsRevisionModel.create({
        articleId: params.articleId,
        revisionNumber: nextNumber,
        isInitial: Boolean(params.isInitial),
        changeSummary: params.changeSummary,
        ...(params.reason?.trim() ? { reason: params.reason.trim() } : {}),
        snapshot: params.snapshot,
        editor: params.user.id,
        editorName: params.user.name,
        editorRole: params.user.role,
      });
    } catch (error) {
      const isDuplicate =
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code?: number }).code === 11000;
      if (!isDuplicate || attempt === maxAttempts - 1) {
        throw error;
      }
    }
  }
  throw new AppError(500, "REVISION_CREATE_FAILED", "Failed to allocate revision number.");
}

export async function createInitialRevision(
  articleId: string,
  snapshot: RevisionSnapshotData,
  user: AuthUser,
) {
  return createNextRevisionDoc({
    articleId,
    snapshot,
    user,
    changeSummary: "Initial article created",
    isInitial: true,
  });
}

export async function recordRevisionOnUpdate(params: {
  articleId: string;
  beforeSnapshot: RevisionSnapshotData;
  afterSnapshot: RevisionSnapshotData;
  user: AuthUser;
  reason?: string;
}) {
  const diff = computeSnapshotDiffSummary(params.beforeSnapshot, params.afterSnapshot);
  if (!diff.changed) {
    return null;
  }

  const existingCount = await NewsRevisionModel.countDocuments({
    articleId: params.articleId,
  });
  if (existingCount === 0) {
    await createNextRevisionDoc({
      articleId: params.articleId,
      snapshot: params.beforeSnapshot,
      user: params.user,
      changeSummary: "Baseline before edit",
      isInitial: true,
    });
  }

  return createNextRevisionDoc({
    articleId: params.articleId,
    snapshot: params.afterSnapshot,
    user: params.user,
    changeSummary: diff.summary,
    reason: params.reason,
  });
}

export async function listArticleRevisions(
  articleId: string,
  params: { page: number; limit: number },
  user: AuthUser,
) {
  await connectToDatabase();

  const article = await NewsModel.findById(articleId)
    .select("createdBy status")
    .lean();
  if (!article) {
    throw new AppError(404, "NOT_FOUND", "Article not found.");
  }

  if (!canViewRevisions(user, { createdBy: String(article.createdBy) })) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "You do not have permission to view revisions for this article.",
    );
  }

  const skip = (params.page - 1) * params.limit;
  const [items, total, latest] = await Promise.all([
    NewsRevisionModel.find({ articleId })
      .select(
        "articleId revisionNumber isInitial changeSummary reason editorName editorRole createdAt snapshot.title snapshot.status snapshot.isBreaking snapshot.isFeatured",
      )
      .sort({ revisionNumber: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean(),
    NewsRevisionModel.countDocuments({ articleId }),
    NewsRevisionModel.findOne({ articleId })
      .sort({ revisionNumber: -1 })
      .select("revisionNumber")
      .lean(),
  ]);

  return {
    data: items.map((item) => ({
      ...item,
      id: String(item._id),
    })),
    latestRevisionNumber: latest?.revisionNumber ?? 0,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}

export async function getArticleRevisionById(
  articleId: string,
  revisionId: string,
  user: AuthUser,
) {
  await connectToDatabase();

  const article = await NewsModel.findById(articleId).lean();
  if (!article) {
    throw new AppError(404, "NOT_FOUND", "Article not found.");
  }

  if (!canViewRevisions(user, { createdBy: String(article.createdBy) })) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "You do not have permission to view revisions for this article.",
    );
  }

  const revision = await NewsRevisionModel.findOne({
    _id: revisionId,
    articleId,
  })
    .populate("snapshot.category", "name slug")
    .populate("snapshot.author", "name slug")
    .lean();

  if (!revision) {
    throw new AppError(404, "NOT_FOUND", "Revision not found for this article.");
  }

  return {
    revision: {
      ...revision,
      id: String(revision._id),
    },
    current: extractArticleSnapshot(article),
  };
}

export async function restoreArticleRevision(
  articleId: string,
  revisionId: string,
  user: AuthUser,
  reason?: string,
) {
  await connectToDatabase();

  const article = await NewsModel.findById(articleId);
  if (!article) {
    throw new AppError(404, "NOT_FOUND", "Article not found.");
  }

  if (
    !canRestoreRevision(user, {
      createdBy: String(article.createdBy),
      status: article.status,
    })
  ) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "You are not permitted to restore revisions for this article.",
    );
  }

  const targetRevision = await NewsRevisionModel.findOne({
    _id: revisionId,
    articleId,
  }).lean();

  if (!targetRevision) {
    throw new AppError(404, "NOT_FOUND", "Revision not found for this article.");
  }

  const snap = targetRevision.snapshot;
  const [categoryExists, authorExists] = await Promise.all([
    CategoryModel.exists({ _id: snap.category }),
    AuthorModel.exists({ _id: snap.author }),
  ]);

  if (!categoryExists) {
    throw new AppError(
      400,
      "INVALID_CATEGORY",
      "The category referenced by this revision no longer exists.",
    );
  }
  if (!authorExists) {
    throw new AppError(
      400,
      "INVALID_AUTHOR",
      "The author referenced by this revision no longer exists.",
    );
  }

  const beforeSnapshot = extractArticleSnapshot(article);
  const latestStored = await NewsRevisionModel.findOne({ articleId })
    .sort({ revisionNumber: -1 })
    .lean();

  // Never overwrite history: preserve current state as a revision if it differs from latest stored
  if (
    !latestStored ||
    computeSnapshotDiffSummary(
      extractArticleSnapshot(latestStored.snapshot),
      beforeSnapshot,
    ).changed
  ) {
    await createNextRevisionDoc({
      articleId,
      snapshot: beforeSnapshot,
      user,
      changeSummary: latestStored
        ? "Auto-saved before restoring revision"
        : "Baseline before restore",
      isInitial: !latestStored,
    });
  }

  // Apply restored content fields; preserve article ID, translationKey, and never bypass approval
  article.set("title", snap.title ?? {});
  article.set("slug", snap.slug ?? {});
  article.set("excerpt", snap.excerpt ?? {});
  article.set("content", snap.content ?? {});
  article.set("featuredImage", snap.featuredImage);
  article.set("imageCaption", snap.imageCaption ?? {});
  article.set("category", snap.category);
  article.set("author", snap.author);
  article.set("tags", snap.tags ?? []);
  article.set("isFeatured", Boolean(snap.isFeatured));
  article.set("isBreaking", Boolean(snap.isBreaking));
  article.set("seo", snap.seo ?? {});

  const locales: ("bn" | "en")[] = [];
  if (article.title?.bn && article.content?.bn) locales.push("bn");
  if (article.title?.en && article.content?.en) locales.push("en");
  article.availableLocales = locales;

  if (article.status === "REJECTED") {
    article.status = "DRAFT";
    article.reviewStatus = "NOT_SUBMITTED";
    article.rejectionReason = undefined;
  }

  article.reviewHistory.push({
    action: "RESTORED_REVISION",
    actorId: user.id as never,
    actorRole: user.role,
    note: `Restored from revision #${targetRevision.revisionNumber}${reason?.trim() ? `: ${reason.trim()}` : ""}`,
    at: new Date(),
  });

  await article.save();

  const afterSnapshot = extractArticleSnapshot(article);
  const newRevision = await createNextRevisionDoc({
    articleId,
    snapshot: afterSnapshot,
    user,
    changeSummary: `Restored from revision #${targetRevision.revisionNumber}`,
    reason,
  });

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: "NEWS_REVISION_RESTORE",
    resourceType: "NEWS",
    resourceId: articleId,
    metadata: {
      restoredRevisionId: String(targetRevision._id),
      restoredRevisionNumber: targetRevision.revisionNumber,
      newRevisionNumber: newRevision.revisionNumber,
    },
  });

  if (article.status === "PUBLISHED") {
    revalidatePublicContent({ slugs: article.slug });
  }

  return {
    article: article.toJSON(),
    revision: newRevision.toJSON(),
  };
}
