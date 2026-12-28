import Link from "next/link";
import { StatusBadge } from "@/components/admin/ui/AdminPrimitives";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { canReviewOrPublishNews } from "@/lib/permissions/rbac";
import { getDashboardOverview } from "@/services/dashboard.service";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  const stats = await getDashboardOverview(user);
  const isEditorialLead = canReviewOrPublishNews(user.role);

  const statCards = [
    { label: "Total Articles", value: stats.counts.total },
    { label: "Published", value: stats.counts.published },
    { label: "Drafts", value: stats.counts.draft },
    { label: "Pending Review", value: stats.counts.pendingReview },
    { label: "Rejected", value: stats.counts.rejected },
    { label: "Scheduled", value: stats.counts.scheduled },
    { label: "Authors", value: stats.counts.authors },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-wider text-brand uppercase">
            {isEditorialLead ? "Newsroom Desk Overview" : "Reporter Workspace"}
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-ink sm:text-3xl">
            Welcome back, {user.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/news/create"
            className="inline-flex h-10 items-center bg-brand px-4 text-xs font-bold tracking-wide text-white uppercase transition-colors hover:bg-brand-dark"
          >
            + Write Article
          </Link>
          {isEditorialLead && (
            <Link
              href="/admin/review"
              className="inline-flex h-10 items-center border border-border-strong bg-bg px-4 text-xs font-bold tracking-wide text-ink uppercase transition-colors hover:border-ink"
            >
              Review Queue ({stats.counts.pendingReview})
            </Link>
          )}
        </div>
      </header>

      {!stats.configured ? (
        <div className="border border-brand/40 bg-bg p-6">
          <h2 className="font-serif text-lg font-bold text-brand">
            Database Connection Not Configured
          </h2>
          <p className="mt-1.5 text-sm text-ink-secondary">
            {stats.configReason ||
              "Set MONGODB_URI in your environment to view live newsroom statistics and manage database content."}
          </p>
        </div>
      ) : (
        <>
          <section aria-label="Dashboard statistics">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
              {statCards.map((card) => (
                <div
                  key={card.label}
                  className="border border-border bg-bg p-4"
                >
                  <p className="text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    {card.label}
                  </p>
                  <p className="mt-2 font-serif text-2xl font-bold text-ink tabular-nums">
                    {card.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <section className="border border-border bg-bg p-5 lg:col-span-8">
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                <h2 className="font-serif text-lg font-bold text-ink">
                  Recent Articles
                </h2>
                <Link
                  href="/admin/news"
                  className="text-xs font-bold tracking-wider text-brand uppercase hover:underline"
                >
                  View All →
                </Link>
              </div>

              {stats.recentArticles.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  No articles found in the database yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                        <th className="py-2 pr-3">Headline</th>
                        <th className="py-2 pr-3">Category</th>
                        <th className="py-2 pr-3">Author</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {stats.recentArticles.map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 pr-3 font-semibold text-ink">
                            <Link
                              href={`/admin/news/${item.id}/edit`}
                              className="hover:text-brand hover:underline"
                            >
                              {item.title}
                            </Link>
                          </td>
                          <td className="py-3 pr-3 text-ink-secondary">
                            {item.categoryName}
                          </td>
                          <td className="py-3 pr-3 text-ink-secondary">
                            {item.authorName}
                          </td>
                          <td className="py-3">
                            <StatusBadge value={item.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="border border-border bg-bg p-5 lg:col-span-4">
              <div className="mb-4 border-b border-border pb-3">
                <h2 className="font-serif text-lg font-bold text-ink">
                  Recent Editorial Activity
                </h2>
              </div>

              {stats.recentActivity.length === 0 ? (
                <p className="py-6 text-sm text-ink-muted">
                  No audit activity recorded yet.
                </p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {stats.recentActivity.map((log) => (
                    <li key={log.id} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-ink">
                          {log.action.replace(/_/g, " ")}
                        </span>
                        <span className="text-[11px] text-ink-muted">
                          {log.actorRole}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-ink-muted">
                        {log.resourceType} ·{" "}
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString()
                          : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
