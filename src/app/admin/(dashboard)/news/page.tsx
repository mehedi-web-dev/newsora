import Link from "next/link";
import { NewsListClient } from "@/components/admin/news/NewsListClient";
import { loadEditorOptions } from "@/lib/admin/options";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { canDeleteNews } from "@/lib/permissions/rbac";

export const dynamic = "force-dynamic";

export default async function AdminNewsPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  const { configured, categories, authors } = await loadEditorOptions();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink">
            News Management
          </h1>
          <p className="mt-1 text-xs text-ink-muted">
            Search, filter, edit, and manage bilingual editorial articles.
          </p>
        </div>

        <Link
          href="/admin/news/create"
          className="inline-flex h-10 items-center bg-brand px-4 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-brand-dark"
        >
          + Write Article
        </Link>
      </header>

      {!configured ? (
        <div className="border border-brand/40 bg-bg p-6 text-sm text-ink-secondary">
          Database is not configured (`MONGODB_URI` missing). Configure MongoDB to manage articles.
        </div>
      ) : (
        <NewsListClient
          categories={categories}
          authors={authors}
          canDelete={canDeleteNews(user.role)}
        />
      )}
    </div>
  );
}
