import { getCloudinaryConfig, getServerEnv } from "@/lib/db/env";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canReadNonPublicNews, canReviewOrPublishNews } from "@/lib/permissions/rbac";
import { AuditLogModel } from "@/models/AuditLog";
import { AuthorModel } from "@/models/Author";
import { NewsModel } from "@/models/News";
import type { AuthUser } from "@/types/backend";

export interface DashboardStats {
  configured: boolean;
  configReason?: string;
  cloudinaryConfigured: boolean;
  counts: {
    total: number;
    published: number;
    draft: number;
    pendingReview: number;
    rejected: number;
    scheduled: number;
    authors: number;
  };
  recentArticles: Array<{
    id: string;
    title: string;
    status: string;
    updatedAt: string;
    authorName: string;
    categoryName: string;
  }>;
  recentActivity: Array<{
    id: string;
    action: string;
    resourceType: string;
    actorRole: string;
    createdAt: string;
  }>;
}

export async function getDashboardOverview(user: AuthUser): Promise<DashboardStats> {
  const env = getServerEnv();
  const cloudinary = getCloudinaryConfig();

  if (!env.MONGODB_URI) {
    return {
      configured: false,
      configReason: "MONGODB_URI is not configured in the server environment.",
      cloudinaryConfigured: cloudinary.configured,
      counts: {
        total: 0,
        published: 0,
        draft: 0,
        pendingReview: 0,
        rejected: 0,
        scheduled: 0,
        authors: 0,
      },
      recentArticles: [],
      recentActivity: [],
    };
  }

  try {
    await connectToDatabase();

    const isEditorialLead = canReviewOrPublishNews(user.role);
    const baseFilter: Record<string, unknown> = isEditorialLead
      ? {}
      : canReadNonPublicNews(user.role)
        ? { createdBy: user.id }
        : { status: "PUBLISHED" };

    const [
      total,
      published,
      draft,
      pendingReview,
      rejected,
      scheduled,
      authors,
      recentDocs,
      auditDocs,
    ] = await Promise.all([
      NewsModel.countDocuments(baseFilter),
      NewsModel.countDocuments({ ...baseFilter, status: "PUBLISHED" }),
      NewsModel.countDocuments({ ...baseFilter, status: "DRAFT" }),
      NewsModel.countDocuments({ ...baseFilter, status: "PENDING_REVIEW" }),
      NewsModel.countDocuments({ ...baseFilter, status: "REJECTED" }),
      NewsModel.countDocuments({ ...baseFilter, status: "SCHEDULED" }),
      AuthorModel.countDocuments(),
      NewsModel.find(baseFilter)
        .populate("author", "name")
        .populate("category", "name")
        .sort({ updatedAt: -1 })
        .limit(6)
        .lean(),
      AuditLogModel.find(isEditorialLead ? {} : { actorId: user.id })
        .sort({ createdAt: -1 })
        .limit(8)
        .lean(),
    ]);

    return {
      configured: true,
      cloudinaryConfigured: cloudinary.configured,
      counts: {
        total,
        published,
        draft,
        pendingReview,
        rejected,
        scheduled,
        authors,
      },
      recentArticles: recentDocs.map((doc) => {
        const titleObj = doc.title as { en?: string; bn?: string } | undefined;
        const authorObj = doc.author as { name?: { en?: string; bn?: string } } | undefined;
        const categoryObj = doc.category as { name?: { en?: string; bn?: string } } | undefined;

        return {
          id: String(doc._id),
          title: titleObj?.en || titleObj?.bn || "Untitled",
          status: doc.status,
          updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
          authorName: authorObj?.name?.en || authorObj?.name?.bn || "—",
          categoryName: categoryObj?.name?.en || categoryObj?.name?.bn || "—",
        };
      }),
      recentActivity: auditDocs.map((log) => ({
        id: String(log._id),
        action: log.action,
        resourceType: log.resourceType,
        actorRole: log.actorRole,
        createdAt: log.createdAt ? new Date(log.createdAt).toISOString() : "",
      })),
    };
  } catch (error) {
    return {
      configured: false,
      configReason:
        error instanceof Error ? error.message : "Unable to connect to MongoDB.",
      cloudinaryConfigured: cloudinary.configured,
      counts: {
        total: 0,
        published: 0,
        draft: 0,
        pendingReview: 0,
        rejected: 0,
        scheduled: 0,
        authors: 0,
      },
      recentArticles: [],
      recentActivity: [],
    };
  }
}
