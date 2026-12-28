import { UsersClient } from "@/components/admin/users/UsersClient";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { canManageUsers } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  if (!canManageUsers(user.role)) {
    return (
      <div className="border border-brand/40 bg-bg p-6">
        <h1 className="font-serif text-xl font-bold text-brand">Access Denied</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          Only Administrators and Super Admins can manage user accounts and roles.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Users & Role Management
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Create staff accounts, assign editorial roles, and manage account status.
        </p>
      </header>

      <UsersClient currentUserId={user.id} currentUserRole={user.role} />
    </div>
  );
}
