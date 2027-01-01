import "@/models/Author";
import "@/models/Category";
import { connectToDatabase } from "@/lib/db/mongoose";
import { NewsModel } from "@/models/News";
import type { ArticleStatus } from "@/types/backend";

export type CalendarStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "APPROVED"
  | "SCHEDULED"
  | "PUBLISHED";

const ALL_CALENDAR_STATUSES: readonly CalendarStatus[] = [
  "DRAFT",
  "PENDING_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
];

export interface CalendarQueryParams {
  startUtc: Date;
  endUtc: Date;
  status?: CalendarStatus;
  author?: string;
  category?: string;
  locale?: "bn" | "en";
  limit: number;
}

export async function findCalendarArticles(params: CalendarQueryParams) {
  await connectToDatabase();

  const filter: Record<string, unknown> = {};

  if (params.author) filter.author = params.author;
  if (params.category) filter.category = params.category;
  if (params.locale) filter.availableLocales = params.locale;

  const rangeClause = { $gte: params.startUtc, $lte: params.endUtc };

  if (params.status) {
    filter.status = params.status;
    if (params.status === "SCHEDULED") {
      filter.scheduledAt = rangeClause;
    } else if (params.status === "PUBLISHED") {
      filter.$or = [
        { publishedAt: rangeClause },
        { publishedAt: { $exists: false }, updatedAt: rangeClause },
      ];
    } else {
      filter.updatedAt = rangeClause;
    }
  } else {
    filter.status = { $in: ALL_CALENDAR_STATUSES };
    filter.$or = [
      { status: "SCHEDULED", scheduledAt: rangeClause },
      { status: "PUBLISHED", publishedAt: rangeClause },
      {
        status: "PUBLISHED",
        publishedAt: { $exists: false },
        updatedAt: rangeClause,
      },
      {
        status: { $in: ["DRAFT", "PENDING_REVIEW", "APPROVED"] },
        updatedAt: rangeClause,
      },
    ];
  }

  return NewsModel.find(filter)
    .select(
      "title slug status reviewStatus availableLocales author category createdBy scheduledAt publishedAt updatedAt createdAt",
    )
    .populate("author", "name")
    .populate("category", "name")
    .sort({ scheduledAt: 1, publishedAt: -1, updatedAt: -1 })
    .limit(params.limit)
    .lean<
      Array<{
        _id: unknown;
        title?: { bn?: string; en?: string };
        slug?: { bn?: string; en?: string };
        status: ArticleStatus;
        reviewStatus: string;
        availableLocales?: ("bn" | "en")[];
        author?: { _id?: unknown; name?: { bn?: string; en?: string } } | unknown;
        category?: { _id?: unknown; name?: { bn?: string; en?: string } } | unknown;
        createdBy: unknown;
        scheduledAt?: Date;
        publishedAt?: Date;
        updatedAt?: Date;
        createdAt?: Date;
      }>
    >();
}
