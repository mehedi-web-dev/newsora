import "@/models/Author";
import "@/models/Category";
import { NewsModel } from "@/models/News";
import type { ArticleStatus } from "@/types/backend";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export interface FindNewsParams {
  page: number;
  limit: number;
  locale?: "bn" | "en";
  category?: string;
  author?: string;
  status?: ArticleStatus;
  search?: string;
  sort?: "newest" | "oldest";
  publicOnly: boolean;
}

export async function findNewsPaginated(params: FindNewsParams) {
  const filter: Record<string, unknown> = {};

  if (params.publicOnly) {
    filter.status = "PUBLISHED";
  } else if (params.status) {
    filter.status = params.status;
  }

  if (params.locale) {
    filter.availableLocales = params.locale;
  }

  if (params.category) {
    filter.category = params.category;
  }

  if (params.author) {
    filter.author = params.author;
  }

  if (params.search) {
    const regex = new RegExp(escapeRegex(params.search), "i");
    filter.$or = [
      { "title.bn": regex },
      { "title.en": regex },
      { "excerpt.bn": regex },
      { "excerpt.en": regex },
      { tags: regex },
    ];
  }

  const sortDir = params.sort === "oldest" ? 1 : -1;
  const skip = (params.page - 1) * params.limit;

  const [items, total] = await Promise.all([
    NewsModel.find(filter)
      .populate("category", "name slug")
      .populate("author", "name slug designation initials avatar")
      .sort({ publishedAt: sortDir, createdAt: sortDir })
      .skip(skip)
      .limit(params.limit)
      .lean(),
    NewsModel.countDocuments(filter),
  ]);

  return {
    data: items,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
  };
}
