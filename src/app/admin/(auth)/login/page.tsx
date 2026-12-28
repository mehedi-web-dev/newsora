import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/auth/LoginForm";
import { getAuthenticatedUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  try {
    const existingUser = await getAuthenticatedUser();
    if (existingUser) {
      redirect("/admin");
    }
  } catch {
    // Database may not be configured yet; render login form cleanly
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <LoginForm />
    </div>
  );
}
