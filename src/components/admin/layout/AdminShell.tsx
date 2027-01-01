"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CloseIcon, GlobeIcon, MenuIcon } from "@/components/icons";
import { AdminButton, StatusBadge } from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import {
  canManageAuthors,
  canManageCategories,
  canManageUsers,
  canReviewOrPublishNews,
  canViewAnalytics,
} from "@/lib/permissions/rbac";
import type { AuthUser } from "@/types/backend";

interface NavLinkItem {
  label: string;
  href: string;
  visible: boolean;
}

export function AdminShell({
  user,
  children,
}: {
  user: AuthUser;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { pushToast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const navItems: NavLinkItem[] = [
    { label: "Overview", href: "/admin", visible: true },
    { label: "All Articles", href: "/admin/news", visible: true },
    { label: "Write Article", href: "/admin/news/create", visible: true },
    {
      label: "Editorial Review",
      href: "/admin/review",
      visible: canReviewOrPublishNews(user.role),
    },
    { label: "Calendar", href: "/admin/calendar", visible: true },
    {
      label: "Analytics",
      href: "/admin/analytics",
      visible: canViewAnalytics(user.role),
    },
    { label: "Media Library", href: "/admin/media", visible: true },
    {
      label: "Categories",
      href: "/admin/categories",
      visible: canManageCategories(user.role),
    },
    {
      label: "Authors",
      href: "/admin/authors",
      visible: canManageAuthors(user.role),
    },
    {
      label: "Users & Roles",
      href: "/admin/users",
      visible: canManageUsers(user.role),
    },
    { label: "Settings", href: "/admin/settings", visible: true },
    { label: "My Profile", href: "/admin/profile", visible: true },
  ].filter((item) => item.visible);

  const breadcrumbs = (pathname || "/admin")
    .split("/")
    .filter(Boolean)
    .map((segment, index, arr) => ({
      label: segment.charAt(0).toUpperCase() + segment.slice(1),
      href: `/${arr.slice(0, index + 1).join("/")}`,
    }));

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      pushToast("info", "Signed out of Newsora Newsroom.");
      router.push("/admin/login");
      router.refresh();
    } catch {
      pushToast("error", "Unable to complete logout.");
    } finally {
      setLoggingOut(false);
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-bg">
      <div>
        <div className="border-b border-border px-5 py-4">
          <Link href="/admin" className="inline-flex items-baseline gap-1.5">
            <span className="font-serif text-xl font-bold tracking-tight text-ink">
              NEWSORA
            </span>
            <span className="h-1.5 w-1.5 bg-brand" aria-hidden="true" />
          </Link>
          <p className="mt-0.5 text-[11px] font-semibold tracking-wider text-ink-muted uppercase">
            Editorial CMS
          </p>
        </div>

        <nav aria-label="Admin navigation" className="p-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname?.startsWith(item.href);

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center border-l-2 px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-l-brand bg-surface text-brand"
                        : "border-l-transparent text-ink-secondary hover:bg-surface hover:text-ink"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border p-4">
        <Link
          href="/bn"
          target="_blank"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:text-brand"
        >
          <GlobeIcon className="h-3.5 w-3.5 text-brand" />
          <span>View Public Edition</span>
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-border bg-bg lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 border-r border-border bg-bg">
            <div className="flex justify-end border-b border-border p-2">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="inline-flex h-9 w-9 items-center justify-center text-ink"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-bg px-4 py-3 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open sidebar"
                className="inline-flex h-9 w-9 items-center justify-center border border-border text-ink lg:hidden"
              >
                <MenuIcon className="h-5 w-5" />
              </button>

              <nav aria-label="Breadcrumb" className="hidden sm:block">
                <ol className="flex items-center gap-1.5 text-xs text-ink-muted">
                  {breadcrumbs.map((crumb, idx) => (
                    <li key={crumb.href} className="inline-flex items-center gap-1.5">
                      {idx > 0 && <span aria-hidden="true">/</span>}
                      <Link
                        href={crumb.href}
                        className={
                          idx === breadcrumbs.length - 1
                            ? "font-bold text-ink"
                            : "hover:text-brand"
                        }
                      >
                        {crumb.label}
                      </Link>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-bold text-ink">{user.name}</p>
                <p className="text-[11px] text-ink-muted">{user.email}</p>
              </div>
              <StatusBadge value={user.role} />
              <AdminButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? "..." : "Logout"}
              </AdminButton>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
