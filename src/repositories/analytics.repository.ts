import { connectToDatabase } from "@/lib/db/mongoose";
import { ArticleViewModel } from "@/models/ArticleView";
import { NewsModel } from "@/models/News";

export interface DailyViewRow {
  _id: { dateKey: string; locale: "bn" | "en" };
  count: number;
}

export interface ArticlePerformanceRow {
  articleId: string;
  title: { bn?: string; en?: string };
  slug: { bn?: string; en?: string };
  categoryName: { bn?: string; en?: string };
  authorName: { bn?: string; en?: string };
  publishedAt?: string;
  totalViews: number;
  bnViews: number;
  enViews: number;
}

export interface CategoryPerformanceRow {
  categoryId: string;
  name: { bn?: string; en?: string };
  slug: { bn?: string; en?: string };
  totalViews: number;
  bnViews: number;
  enViews: number;
}

export interface AuthorPerformanceRow {
  authorId: string;
  name: { bn?: string; en?: string };
  publishedCount: number;
  totalViews: number;
  bnViews: number;
  enViews: number;
}

export async function aggregateEditorialAnalytics(params: {
  startUtc: Date;
  endUtc: Date;
  todayKey: string;
  page: number;
  limit: number;
}) {
  await connectToDatabase();

  const rangeMatch = {
    viewedAt: { $gte: params.startUtc, $lte: params.endUtc },
  };
  const trendingStart = new Date(params.endUtc.getTime() - 24 * 60 * 60 * 1000);
  const skip = (params.page - 1) * params.limit;

  const [
    totalPublishedArticles,
    totalViewsAllTime,
    viewsToday,
    localeCountsRaw,
    dailyViewsRaw,
    articlePerfFacetRaw,
    trendingRaw,
    recentPublishedDocs,
    categoryPerfRaw,
    authorViewsRaw,
    authorPublishedRaw,
  ] = await Promise.all([
    NewsModel.countDocuments({ status: "PUBLISHED", isDemo: { $ne: true } }),
    ArticleViewModel.countDocuments(),
    ArticleViewModel.countDocuments({ dateKey: params.todayKey }),
    ArticleViewModel.aggregate<{ _id: "bn" | "en"; count: number }>([
      { $match: rangeMatch },
      { $group: { _id: "$locale", count: { $sum: 1 } } },
    ]),
    ArticleViewModel.aggregate<DailyViewRow>([
      { $match: rangeMatch },
      {
        $group: {
          _id: { dateKey: "$dateKey", locale: "$locale" },
          count: { $sum: 1 },
        },
      },
    ]),
    ArticleViewModel.aggregate<{
      total: Array<{ count: number }>;
      items: ArticlePerformanceRow[];
    }>([
      { $match: rangeMatch },
      {
        $group: {
          _id: "$articleId",
          totalViews: { $sum: 1 },
          bnViews: { $sum: { $cond: [{ $eq: ["$locale", "bn"] }, 1, 0] } },
          enViews: { $sum: { $cond: [{ $eq: ["$locale", "en"] }, 1, 0] } },
        },
      },
      { $sort: { totalViews: -1, _id: 1 } },
      {
        $facet: {
          total: [{ $count: "count" }],
          items: [
            { $skip: skip },
            { $limit: params.limit },
            {
              $lookup: {
                from: "news",
                localField: "_id",
                foreignField: "_id",
                as: "article",
              },
            },
            { $unwind: { path: "$article", preserveNullAndEmptyArrays: true } },
            {
              $lookup: {
                from: "categories",
                localField: "article.category",
                foreignField: "_id",
                as: "cat",
              },
            },
            { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
            {
              $lookup: {
                from: "authors",
                localField: "article.author",
                foreignField: "_id",
                as: "auth",
              },
            },
            { $unwind: { path: "$auth", preserveNullAndEmptyArrays: true } },
            {
              $project: {
                _id: 0,
                articleId: { $toString: "$_id" },
                title: "$article.title",
                slug: "$article.slug",
                categoryName: "$cat.name",
                authorName: "$auth.name",
                publishedAt: "$article.publishedAt",
                totalViews: 1,
                bnViews: 1,
                enViews: 1,
              },
            },
          ],
        },
      },
    ]),
    ArticleViewModel.aggregate<ArticlePerformanceRow>([
      { $match: { viewedAt: { $gte: trendingStart, $lte: params.endUtc } } },
      {
        $group: {
          _id: "$articleId",
          totalViews: { $sum: 1 },
          bnViews: { $sum: { $cond: [{ $eq: ["$locale", "bn"] }, 1, 0] } },
          enViews: { $sum: { $cond: [{ $eq: ["$locale", "en"] }, 1, 0] } },
        },
      },
      { $sort: { totalViews: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "news",
          localField: "_id",
          foreignField: "_id",
          as: "article",
        },
      },
      { $unwind: { path: "$article", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          articleId: { $toString: "$_id" },
          title: "$article.title",
          slug: "$article.slug",
          publishedAt: "$article.publishedAt",
          totalViews: 1,
          bnViews: 1,
          enViews: 1,
        },
      },
    ]),
    NewsModel.find({ status: "PUBLISHED", isDemo: { $ne: true } })
      .select("title slug publishedAt")
      .sort({ publishedAt: -1 })
      .limit(5)
      .lean(),
    ArticleViewModel.aggregate<CategoryPerformanceRow>([
      { $match: rangeMatch },
      {
        $lookup: {
          from: "news",
          localField: "articleId",
          foreignField: "_id",
          as: "article",
        },
      },
      { $unwind: "$article" },
      {
        $group: {
          _id: "$article.category",
          totalViews: { $sum: 1 },
          bnViews: { $sum: { $cond: [{ $eq: ["$locale", "bn"] }, 1, 0] } },
          enViews: { $sum: { $cond: [{ $eq: ["$locale", "en"] }, 1, 0] } },
        },
      },
      { $sort: { totalViews: -1 } },
      {
        $lookup: {
          from: "categories",
          localField: "_id",
          foreignField: "_id",
          as: "cat",
        },
      },
      { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          categoryId: { $toString: "$_id" },
          name: "$cat.name",
          slug: "$cat.slug",
          totalViews: 1,
          bnViews: 1,
          enViews: 1,
        },
      },
    ]),
    ArticleViewModel.aggregate<{
      _id: unknown;
      totalViews: number;
      bnViews: number;
      enViews: number;
    }>([
      { $match: rangeMatch },
      {
        $lookup: {
          from: "news",
          localField: "articleId",
          foreignField: "_id",
          as: "article",
        },
      },
      { $unwind: "$article" },
      {
        $group: {
          _id: "$article.author",
          totalViews: { $sum: 1 },
          bnViews: { $sum: { $cond: [{ $eq: ["$locale", "bn"] }, 1, 0] } },
          enViews: { $sum: { $cond: [{ $eq: ["$locale", "en"] }, 1, 0] } },
        },
      },
    ]),
    NewsModel.aggregate<{
      _id: unknown;
      publishedCount: number;
      authorName: { bn?: string; en?: string };
    }>([
      { $match: { status: "PUBLISHED", isDemo: { $ne: true } } },
      {
        $group: {
          _id: "$author",
          publishedCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "authors",
          localField: "_id",
          foreignField: "_id",
          as: "auth",
        },
      },
      { $unwind: { path: "$auth", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          publishedCount: 1,
          authorName: "$auth.name",
        },
      },
    ]),
  ]);

  // Single $in aggregation for recent published articles' views
  const recentIds = recentPublishedDocs.map((d) => d._id);
  const recentViewCounts =
    recentIds.length > 0
      ? await ArticleViewModel.aggregate<{ _id: unknown; views: number }>([
          { $match: { ...rangeMatch, articleId: { $in: recentIds } } },
          { $group: { _id: "$articleId", views: { $sum: 1 } } },
        ])
      : [];
  const recentViewMap = new Map(
    recentViewCounts.map((r) => [String(r._id), r.views]),
  );

  const recentlyPublished = recentPublishedDocs.map((doc) => ({
    articleId: String(doc._id),
    title: doc.title ?? {},
    slug: doc.slug ?? {},
    publishedAt: doc.publishedAt ? new Date(doc.publishedAt).toISOString() : undefined,
    viewsInRange: recentViewMap.get(String(doc._id)) ?? 0,
  }));

  // Merge author published counts and views in range
  const authorViewMap = new Map(
    authorViewsRaw.map((row) => [String(row._id), row]),
  );
  const authorsPerformance: AuthorPerformanceRow[] = authorPublishedRaw
    .map((row) => {
      const id = String(row._id);
      const views = authorViewMap.get(id);
      return {
        authorId: id,
        name: row.authorName ?? {},
        publishedCount: row.publishedCount,
        totalViews: views?.totalViews ?? 0,
        bnViews: views?.bnViews ?? 0,
        enViews: views?.enViews ?? 0,
      };
    })
    .sort((a, b) => b.totalViews - a.totalViews || b.publishedCount - a.publishedCount);

  const bnViewsInRange =
    localeCountsRaw.find((r) => r._id === "bn")?.count ?? 0;
  const enViewsInRange =
    localeCountsRaw.find((r) => r._id === "en")?.count ?? 0;
  const viewsInRange = bnViewsInRange + enViewsInRange;

  const facet = articlePerfFacetRaw[0] ?? { total: [], items: [] };
  const articleTotal = facet.total[0]?.count ?? 0;

  return {
    totalPublishedArticles,
    totalViewsAllTime,
    viewsToday,
    viewsInRange,
    bnViewsInRange,
    enViewsInRange,
    dailyViewsRaw,
    articlePerformance: {
      items: facet.items,
      total: articleTotal,
    },
    trendingArticles: trendingRaw,
    recentlyPublished,
    categoriesPerformance: categoryPerfRaw,
    authorsPerformance,
  };
}
