import { ProfileForm } from "@/components/admin/profile/ProfileForm";
import { getAuthenticatedUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">My Profile</h1>
        <p className="mt-1 text-xs text-ink-muted">
          Manage your display name, avatar, and account password.
        </p>
      </header>

      <ProfileForm user={user} />
    </div>
  );
}
