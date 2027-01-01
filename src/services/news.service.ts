import mongoose from "mongoose";
import { revalidatePublicContent } from "@/lib/cache/revalidate";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  canCreateNews,
  canDeleteNews,
  canEditNews,
  canReadNonPublicNews,
  canReviewOrPublishNews,
  canSubmitNews,
  canTransitionArticleStatus,
  type WorkflowAction,
} from "@/lib/permissions/rbac";
import { AppError } from "@/lib/security/errors";
import { AuthorModel } from "@/models/Author";
import { CategoryModel } from "@/models/Category";
import { NewsModel, type INews } from "@/models/News";
import { findNewsPaginated, type FindNewsParams } from "@/repositories/news.repository";
import { recordAuditLog } from "@/services/audit.service";
import {
  createInitialRevision,
  extractArticleSnapshot,
  recordRevisionOnUpdate,
} from "@/services/revision.service";
import type { AuthUser, LocalizedField } from "@/types/backend";

function computeAvailableLocales(
  title: LocalizedField,
  content: LocalizedField,
): ("bn" | "en")[] {
  const locales: ("bn" | "en")[] = [];
  if (title.bn && content.bn) locales.push("bn");
  if (title.en && content.en) locales.push("en");
  return locales;
}

export async function listNewsArticles(
  params: Omit<FindNewsParams, "publicOnly">,
  user: AuthUser | null,
) {
  await connectToDatabase();

  const canSeeNonPublic = Boolean(user && canReadNonPublicNews(user.role));
  const publicOnly = !canSeeNonPublic || params.status === "PUBLISHED";

  return findNewsPaginated({
    ...params,
    publicOnly,
  });
}

export async function getNewsArticleById(id: string, user: AuthUser | null) {
  await connectToDatabase();

  const article = await NewsModel.findById(id)
    .populate("category", "name slug")
    .populate("author", "name slug designation initials avatar")
    .lean();

  if (!article) {
    throw new AppError(404, "NOT_FOUND", "Article not found.");
  }

  if (article.status !== "PUBLISHED") {
    if (!user || !canReadNonPublicNews(user.role)) {
      throw new AppError(404, "NOT_FOUND", "Article not found.");
    }
  }

  return article;
}

export async function createNewsArticle(
  input: {
    title: LocalizedField;
    slug: LocalizedField;
    excerpt: LocalizedField;
    content: LocalizedField;
    featuredImage: string;
    imageCaption?: LocalizedField;
    category: string;
    author: string;
    tags: string[];
    translationKey: string;
    isFeatured?: boolean;
    isBreaking?: boolean;
    scheduledAt?: string;
    seo?: INews["seo"];
  },
  user: AuthUser,
) {
  if (!canCreateNews(user.role)) {
    throw new AppError(403, "FORBIDDEN", "Insufficient permissions to create articles.");
  }

  await connectToDatabase();

  const [categoryExists, authorExists] = await Promise.all([
    CategoryModel.exists({ _id: input.category }),
    AuthorModel.exists({ _id: input.author }),
  ]);

  if (!categoryExists) {
    throw new AppError(400, "INVALID_CATEGORY", "Referenced category does not exist.");
  }
  if (!authorExists) {
    throw new AppError(400, "INVALID_AUTHOR", "Referenced author does not exist.");
  }

  const availableLocales = computeAvailableLocales(input.title, input.content);

  const created = await NewsModel.create({
    ...input,
    scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : undefined,
    createdBy: user.id,
    availableLocales,
    status: "DRAFT",
    reviewStatus: "NOT_SUBMITTED",
    reviewHistory: [
      {
        action: "CREATED_DRAFT",
        actorId: user.id,
        actorRole: user.role,
        at: new Date(),
      },
    ],
  });

  await createInitialRevision(
    String(created._id),
    extractArticleSnapshot(created),
    user,
  );

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: "NEWS_CREATE",
    resourceType: "NEWS",
    resourceId: String(created._id),
    metadata: { translationKey: created.translationKey },
  });

  return created.toJSON();
}

export async function updateNewsArticle(
  id: string,
  updates: Record<string, unknown>,
  user: AuthUser,
) {
  await connectToDatabase();
  const article = await NewsModel.findById(id);
  if (!article) {
    throw new AppError(404, "NOT_FOUND", "Article not found.");
  }

  if (
    !canEditNews(user, {
      createdBy: String(article.createdBy),
      status: article.status,
    })
  ) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "You are not permitted to edit this article in its current state.",
    );
  }

  const beforeSnapshot = extractArticleSnapshot(article);

  // Whitelist editable fields; never allow mass assignment of status/createdBy
  const allowedFields = [
    "title",
    "slug",
    "excerpt",
    "content",
    "featuredImage",
    "imageCaption",
    "category",
    "author",
    "tags",
    "translationKey",
    "isFeatured",
    "isBreaking",
    "scheduledAt",
    "seo",
  ] as const;

  for (const field of allowedFields) {
    if (field in updates && updates[field] !== undefined) {
      article.set(field, updates[field]);
    }
  }

  article.availableLocales = computeAvailableLocales(
    article.title,
    article.content,
  );
  await article.save();

  const afterSnapshot = extractArticleSnapshot(article);
  await recordRevisionOnUpdate({
    articleId: String(article._id),
    beforeSnapshot,
    afterSnapshot,
    user,
    reason:
      typeof updates.revisionReason === "string"
        ? updates.revisionReason
        : undefined,
  });

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: "NEWS_UPDATE",
    resourceType: "NEWS",
    resourceId: String(article._id),
  });

  if (article.status === "PUBLISHED") {
    revalidatePublicContent({ slugs: article.slug });
  }

  return article.toJSON();
}

export async function deleteNewsArticle(id: string, user: AuthUser) {
  if (!canDeleteNews(user.role)) {
    throw new AppError(403, "FORBIDDEN", "Only administrators may delete articles.");
  }

  await connectToDatabase();
  const deleted = await NewsModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError(404, "NOT_FOUND", "Article not found.");
  }

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: "NEWS_DELETE",
    resourceType: "NEWS",
    resourceId: id,
  });

  revalidatePublicContent({ slugs: deleted.slug });

  return { deleted: true, id };
}

export async function transitionNewsWorkflow(
  id: string,
  action: WorkflowAction,
  user: AuthUser,
  note?: string,
  scheduledAtIso?: string,
) {
  await connectToDatabase();
  const article = await NewsModel.findById(id);
  if (!article) {
    throw new AppError(404, "NOT_FOUND", "Article not found.");
  }

  if (action === "submit") {
    if (!canSubmitNews(user, String(article.createdBy))) {
      throw new AppError(403, "FORBIDDEN", "Cannot submit another user's article.");
    }
  } else {
    if (!canReviewOrPublishNews(user.role)) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Only editors or administrators may perform this workflow action.",
      );
    }
  }

  if (!canTransitionArticleStatus(article.status, action)) {
    throw new AppError(
      409,
      "INVALID_STATE_TRANSITION",
      `Cannot perform '${action}' from status '${article.status}'.`,
    );
  }

  switch (action) {
    case "submit":
      article.status = "PENDING_REVIEW";
      article.reviewStatus = "PENDING";
      article.rejectionReason = undefined;
      break;
    case "approve":
      article.status = "APPROVED";
      article.reviewStatus = "APPROVED";
      article.rejectionReason = undefined;
      break;
    case "reject":
      article.status = "REJECTED";
      article.reviewStatus = "REJECTED";
      article.rejectionReason = note;
      break;
    case "schedule": {
      if (article.reviewStatus !== "APPROVED") {
        throw new AppError(
          409,
          "APPROVAL_REQUIRED",
          "Only approved articles may be scheduled.",
        );
      }
      if (!scheduledAtIso) {
        throw new AppError(400, "MISSING_SCHEDULE_DATE", "scheduledAt is required.");
      }
      const targetDate = new Date(scheduledAtIso);
      if (Number.isNaN(targetDate.getTime()) || targetDate.getTime() <= Date.now()) {
        throw new AppError(
          400,
          "INVALID_SCHEDULE_DATE",
          "scheduledAt must be a valid future date.",
        );
      }
      article.status = "SCHEDULED";
      article.reviewStatus = "APPROVED";
      article.scheduledAt = targetDate;
      break;
    }
    case "publish":
      article.status = "PUBLISHED";
      article.reviewStatus = "APPROVED";
      article.publishedAt = article.publishedAt ?? new Date();
      break;
    case "archive":
      article.status = "ARCHIVED";
      break;
  }

  article.reviewHistory.push({
    action: action.toUpperCase(),
    actorId: new mongoose.Types.ObjectId(user.id),
    actorRole: user.role,
    note,
    at: new Date(),
  });

  await article.save();

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: `NEWS_${action.toUpperCase()}`,
    resourceType: "NEWS",
    resourceId: String(article._id),
    metadata: note ? { note } : undefined,
  });

  if (action === "publish" || action === "archive") {
    revalidatePublicContent({ slugs: article.slug });
  }

  return article.toJSON();
}
