import { CategoriesClient } from "@/components/admin/categories/CategoriesClient";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { canDeleteCategories, canManageCategories } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  if (!canManageCategories(user.role)) {
    return (
      <div className="border border-brand/40 bg-bg p-6">
        <h1 className="font-serif text-xl font-bold text-brand">Access Denied</h1>
        <p className="mt-2 text-sm text-ink-secondary">
          You do not have permission to manage categories.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Category Management
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Manage bilingual section names, slugs, descriptions, and display order.
        </p>
      </header>

      <CategoriesClient canDelete={canDeleteCategories(user.role)} />
    </div>
  );
}
