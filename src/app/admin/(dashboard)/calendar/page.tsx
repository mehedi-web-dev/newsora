import { EditorialCalendarClient } from "@/components/admin/calendar/EditorialCalendarClient";
import { loadEditorOptions } from "@/lib/admin/options";
import { toDhakaDateKey } from "@/lib/analytics/date-range";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { canReviewOrPublishNews } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminCalendarPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  const { configured, categories, authors } = await loadEditorOptions();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Editorial Calendar
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Plan and review drafts, pending submissions, scheduled publications, and live stories in Asia/Dhaka time.
        </p>
      </header>

      {!configured ? (
        <div className="border border-brand/40 bg-bg p-6 text-sm text-ink-secondary">
          Database is not configured (`MONGODB_URI` missing). Configure MongoDB to view the editorial calendar.
        </div>
      ) : (
        <EditorialCalendarClient
          categories={categories}
          authors={authors}
          canSchedule={canReviewOrPublishNews(user.role)}
          initialDateKey={toDhakaDateKey()}
        />
      )}
    </div>
  );
}
