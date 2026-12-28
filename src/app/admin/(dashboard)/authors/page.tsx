import { AuthorsClient } from "@/components/admin/authors/AuthorsClient";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { canDeleteAuthors, canManageAuthors } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminAuthorsPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  if (!canManageAuthors(user.role)) {
    return (
      <div className="border border-brand/40 bg-bg p-6">
        <h1 className="font-serif text-xl font-bold text-brand">Access Denied</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          You do not have permission to manage authors.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Author Management
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Create and maintain bilingual reporter and contributor profiles.
        </p>
      </header>

      <AuthorsClient canDelete={canDeleteAuthors(user.role)} />
    </div>
  );
}
