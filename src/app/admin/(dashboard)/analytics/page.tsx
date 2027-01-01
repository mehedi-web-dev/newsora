import { AnalyticsDashboardClient } from "@/components/admin/analytics/AnalyticsDashboardClient";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { getServerEnv } from "@/lib/db/env";
import { canViewAnalytics } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  if (!canViewAnalytics(user.role)) {
    return (
      <div className="border border-brand/40 bg-bg p-6">
        <h1 className="font-serif text-xl font-bold text-brand">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Only editors and administrators can access editorial analytics.
        </p>
      </div>
    );
  }

  const { MONGODB_URI } = getServerEnv();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Editorial Analytics
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Track article readership, category performance, author reach, and Bengali vs. English engagement.
        </p>
      </header>

      {!MONGODB_URI ? (
        <div className="border border-brand/40 bg-bg p-6 text-sm text-ink-secondary">
          Database is not configured (`MONGODB_URI` missing). Configure MongoDB to view editorial analytics.
        </div>
      ) : (
        <AnalyticsDashboardClient />
      )}
    </div>
  );
}
