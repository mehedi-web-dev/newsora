import { toDhakaDateKey } from "@/lib/analytics/date-range";
import { validateCalendarDateRange } from "@/lib/calendar/date-utils";
import { canReadNonPublicNews } from "@/lib/permissions/rbac";
import { AppError } from "@/lib/security/errors";
import {
  findCalendarArticles,
  type CalendarStatus,
} from "@/repositories/calendar.repository";
import type { AuthUser } from "@/types/backend";

export interface CalendarEventItem {
  id: string;
  title: { bn?: string; en?: string };
  slug: { bn?: string; en?: string };
  status: CalendarStatus;
  reviewStatus: string;
  availableLocales: ("bn" | "en")[];
  authorName: string;
  categoryName: string;
  eventDateKey: string;
  eventIso: string;
  dateSource: "scheduledAt" | "publishedAt" | "updatedAt";
  scheduledAt?: string;
  publishedAt?: string;
}

export async function getEditorialCalendarEvents(
  params: {
    from: string;
    to: string;
    status?: CalendarStatus;
    author?: string;
    category?: string;
    locale?: "bn" | "en";
    limit: number;
  },
  user: AuthUser,
) {
  if (!canReadNonPublicNews(user.role)) {
    throw new AppError(
      403,
      "FORBIDDEN",
      "Insufficient permissions to view the editorial calendar.",
    );
  }

  const range = validateCalendarDateRange(params.from, params.to);
  const docs = await findCalendarArticles({
    startUtc: range.startUtc,
    endUtc: range.endUtc,
    status: params.status,
    author: params.author,
    category: params.category,
    locale: params.locale,
    limit: params.limit,
  });

  const events: CalendarEventItem[] = docs.map((doc) => {
    let eventDate: Date;
    let dateSource: "scheduledAt" | "publishedAt" | "updatedAt";

    if (doc.status === "SCHEDULED" && doc.scheduledAt) {
      eventDate = new Date(doc.scheduledAt);
      dateSource = "scheduledAt";
    } else if (doc.status === "PUBLISHED" && doc.publishedAt) {
      eventDate = new Date(doc.publishedAt);
      dateSource = "publishedAt";
    } else {
      eventDate = new Date(doc.updatedAt ?? doc.createdAt ?? Date.now());
      dateSource = "updatedAt";
    }

    const authorObj =
      doc.author && typeof doc.author === "object"
        ? (doc.author as { name?: { bn?: string; en?: string } })
        : undefined;
    const categoryObj =
      doc.category && typeof doc.category === "object"
        ? (doc.category as { name?: { bn?: string; en?: string } })
        : undefined;

    return {
      id: String(doc._id),
      title: doc.title ?? {},
      slug: doc.slug ?? {},
      status: doc.status as CalendarStatus,
      reviewStatus: doc.reviewStatus,
      availableLocales: doc.availableLocales ?? [],
      authorName: authorObj?.name?.en || authorObj?.name?.bn || "—",
      categoryName: categoryObj?.name?.en || categoryObj?.name?.bn || "—",
      eventDateKey: toDhakaDateKey(eventDate),
      eventIso: eventDate.toISOString(),
      dateSource,
      ...(doc.scheduledAt
        ? { scheduledAt: new Date(doc.scheduledAt).toISOString() }
        : {}),
      ...(doc.publishedAt
        ? { publishedAt: new Date(doc.publishedAt).toISOString() }
        : {}),
    };
  });

  return {
    timezone: "Asia/Dhaka",
    range: {
      from: range.fromKey,
      to: range.toKey,
    },
    total: events.length,
    events,
  };
}
