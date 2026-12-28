import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/layout/AdminShell";
import { getAuthenticatedUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let user = null;
  try {
    user = await getAuthenticatedUser();
  } catch {
    redirect("/admin/login");
  }

  if (!user) {
    redirect("/admin/login");
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
