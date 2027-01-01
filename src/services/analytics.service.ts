import crypto from "node:crypto";
import {
  resolveDhakaDateRange,
  toDhakaDateKey,
  type AnalyticsRangePreset,
} from "@/lib/analytics/date-range";
import { getAppUrl, getSessionSecret } from "@/lib/db/env";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canViewAnalytics } from "@/lib/permissions/rbac";
import { AppError } from "@/lib/security/errors";
import { ArticleViewModel, type ReferrerCategory } from "@/models/ArticleView";
import { NewsModel } from "@/models/News";
import { aggregateEditorialAnalytics } from "@/repositories/analytics.repository";
import type { AuthUser } from "@/types/backend";

const DUPLICATE_WINDOW_MS = 30 * 60 * 1000;
const REPORT_CACHE_TTL_MS = 60 * 1000;

const BOT_UA_PATTERN =
  /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|headlesschrome|puppeteer|playwright|curl|wget|python-requests|axios|node-fetch|lighthouse|pagespeed|go-http-client/i;

const SEARCH_HOST_PATTERN =
  /(^|\.)(google|bing|yahoo|duckduckgo|yandex|baidu)\./i;
const SOCIAL_HOST_PATTERN =
  /(^|\.)(facebook|fb|t\.co|twitter|x|linkedin|instagram|youtube|reddit|threads)\./i;

export function isLikelyBot(userAgent?: string | null): boolean {
  if (!userAgent || !userAgent.trim()) {
    return true;
  }
  return BOT_UA_PATTERN.test(userAgent);
}

export function categorizeReferrer(
  referrer?: string | null,
  appUrl?: string,
): ReferrerCategory {
  if (!referrer || !referrer.trim()) {
    return "direct";
  }

  try {
    const refHost = new URL(referrer).hostname.toLowerCase();
    const ownHost = new URL(appUrl || getAppUrl()).hostname.toLowerCase();
    if (refHost === ownHost) return "internal";
    if (SEARCH_HOST_PATTERN.test(refHost)) return "search";
    if (SOCIAL_HOST_PATTERN.test(refHost)) return "social";
    return "external";
  } catch {
    return "direct";
  }
}

export function hashVisitorToken(rawVisitorId: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawVisitorId)
    .digest("hex");
}

export async function recordArticleView(params: {
  articleId: string;
  locale: "bn" | "en";
  rawVisitorId: string;
  userAgent?: string | null;
  referrer?: string | null;
  now?: Date;
}): Promise<{ recorded: boolean; reason?: "bot_filtered" | "not_published" | "duplicate" }> {
  if (isLikelyBot(params.userAgent)) {
    return { recorded: false, reason: "bot_filtered" };
  }

  await connectToDatabase();

  const publishedExists = await NewsModel.exists({
    _id: params.articleId,
    status: "PUBLISHED",
  });
  if (!publishedExists) {
    return { recorded: false, reason: "not_published" };
  }

  const now = params.now ?? new Date();
  const visitorKey = hashVisitorToken(params.rawVisitorId);
  const windowStart = new Date(now.getTime() - DUPLICATE_WINDOW_MS);

  const duplicate = await ArticleViewModel.exists({
    articleId: params.articleId,
    visitorKey,
    locale: params.locale,
    viewedAt: { $gte: windowStart },
  });

  if (duplicate) {
    return { recorded: false, reason: "duplicate" };
  }

  await ArticleViewModel.create({
    articleId: params.articleId,
    locale: params.locale,
    visitorKey,
    referrerCategory: categorizeReferrer(params.referrer),
    dateKey: toDhakaDateKey(now),
    viewedAt: now,
  });

  return { recorded: true };
}

interface CachedReport {
  expiresAt: number;
  data: Awaited<ReturnType<typeof buildAnalyticsReport>>;
}

const reportCache = new Map<string, CachedReport>();

export function clearAnalyticsReportCache() {
  reportCache.clear();
}

async function buildAnalyticsReport(params: {
  range: AnalyticsRangePreset;
  from?: string;
  to?: string;
  page: number;
  limit: number;
  now?: Date;
}) {
  const window = resolveDhakaDateRange({
    range: params.range,
    from: params.from,
    to: params.to,
    now: params.now,
  });

  const agg = await aggregateEditorialAnalytics({
    startUtc: window.startUtc,
    endUtc: window.endUtc,
    todayKey: window.todayKey,
    page: params.page,
    limit: params.limit,
  });

  const dailyMap = new Map<string, { bn: number; en: number }>();
  for (const row of agg.dailyViewsRaw) {
    const entry = dailyMap.get(row._id.dateKey) ?? { bn: 0, en: 0 };
    entry[row._id.locale] = row.count;
    dailyMap.set(row._id.dateKey, entry);
  }

  const dailyViews = window.dateKeys.map((dateKey) => {
    const counts = dailyMap.get(dateKey) ?? { bn: 0, en: 0 };
    return {
      dateKey,
      bn: counts.bn,
      en: counts.en,
      total: counts.bn + counts.en,
    };
  });

  const averageViewsPerArticle =
    agg.totalPublishedArticles > 0
      ? Number((agg.totalViewsAllTime / agg.totalPublishedArticles).toFixed(1))
      : 0;

  return {
    timezone: "Asia/Dhaka",
    range: {
      preset: window.range,
      from: window.fromKey,
      to: window.toKey,
      today: window.todayKey,
    },
    overview: {
      totalPublishedArticles: agg.totalPublishedArticles,
      totalViewsAllTime: agg.totalViewsAllTime,
      viewsToday: agg.viewsToday,
      viewsInRange: agg.viewsInRange,
      averageViewsPerArticle,
      bnViewsInRange: agg.bnViewsInRange,
      enViewsInRange: agg.enViewsInRange,
    },
    dailyViews,
    articlePerformance: {
      items: agg.articlePerformance.items,
      pagination: {
        page: params.page,
        limit: params.limit,
        total: agg.articlePerformance.total,
        totalPages: Math.max(
          1,
          Math.ceil(agg.articlePerformance.total / params.limit),
        ),
      },
    },
    trendingArticles: agg.trendingArticles,
    recentlyPublished: agg.recentlyPublished,
    categoriesPerformance: agg.categoriesPerformance,
    authorsPerformance: agg.authorsPerformance,
  };
}

export async function getEditorialAnalyticsReport(
  params: {
    range: AnalyticsRangePreset;
    from?: string;
    to?: string;
    page: number;
    limit: number;
    now?: Date;
  },
  user: AuthUser,
) {
  if (!canViewAnalytics(user.role)) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Only editors and administrators may view editorial analytics.",
    );
  }

  const cacheKey = `${params.range}:${params.from ?? ""}:${params.to ?? ""}:${params.page}:${params.limit}`;
  const cached = reportCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now() && !params.now) {
    return cached.data;
  }

  const data = await buildAnalyticsReport(params);
  if (!params.now) {
    reportCache.set(cacheKey, {
      expiresAt: Date.now() + REPORT_CACHE_TTL_MS,
      data,
    });
  }

  return data;
}
