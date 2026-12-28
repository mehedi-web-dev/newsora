import { ReviewQueueClient } from "@/components/admin/review/ReviewQueueClient";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { canReviewOrPublishNews } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminReviewPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  if (!canReviewOrPublishNews(user.role)) {
    return (
      <div className="border border-brand/40 bg-bg p-6">
        <h1 className="font-serif text-xl font-bold text-brand">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Only Editors and Administrators can access the Editorial Review Queue.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Editorial Review Queue
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Review pending submissions, return feedback, approve, and publish live articles.
        </p>
      </header>

      <ReviewQueueClient />
    </div>
  );
}
