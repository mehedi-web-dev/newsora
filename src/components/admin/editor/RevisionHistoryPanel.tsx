"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  ConfirmDialog,
  EmptyState,
  PaginationBar,
  StatusBadge,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { sanitizeEditorialHtml } from "@/lib/security/sanitize";

interface RevisionSummaryItem {
  id: string;
  revisionNumber: number;
  isInitial: boolean;
  changeSummary: string;
  reason?: string;
  editorName: string;
  editorRole: string;
  createdAt: string;
  snapshot?: {
    title?: { bn?: string; en?: string };
    status?: string;
    isBreaking?: boolean;
    isFeatured?: boolean;
  };
}

interface RevisionDetailPayload {
  revision: {
    id: string;
    revisionNumber: number;
    isInitial: boolean;
    changeSummary: string;
    reason?: string;
    editorName: string;
    editorRole: string;
    createdAt: string;
    snapshot: {
      title?: { bn?: string; en?: string };
      slug?: { bn?: string; en?: string };
      excerpt?: { bn?: string; en?: string };
      content?: { bn?: string; en?: string };
      featuredImage?: string;
      imageCaption?: { bn?: string; en?: string };
      category?: { _id?: string; name?: { bn?: string; en?: string } } | string;
      author?: { _id?: string; name?: { bn?: string; en?: string } } | string;
      tags?: string[];
      isFeatured?: boolean;
      isBreaking?: boolean;
      seo?: {
        metaTitle?: { bn?: string; en?: string };
        metaDescription?: { bn?: string; en?: string };
      };
      status: string;
    };
  };
  current: {
    title?: { bn?: string; en?: string };
    slug?: { bn?: string; en?: string };
    excerpt?: { bn?: string; en?: string };
    content?: { bn?: string; en?: string };
    featuredImage?: string;
    isFeatured?: boolean;
    isBreaking?: boolean;
    seo?: {
      metaTitle?: { bn?: string; en?: string };
      metaDescription?: { bn?: string; en?: string };
    };
    status: string;
  };
}

export interface RestoredArticlePayload {
  status?: string;
  title?: { bn?: string; en?: string };
  slug?: { bn?: string; en?: string };
  excerpt?: { bn?: string; en?: string };
  content?: { bn?: string; en?: string };
  featuredImage?: string;
  imageCaption?: { bn?: string; en?: string };
  category?: unknown;
  author?: unknown;
  tags?: string[];
  isFeatured?: boolean;
  isBreaking?: boolean;
  seo?: {
    metaTitle?: { bn?: string; en?: string };
    metaDescription?: { bn?: string; en?: string };
  };
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function RevisionHistoryPanel({
  articleId,
  refreshKey,
  onRestored,
}: {
  articleId: string;
  refreshKey: number;
  onRestored: (restored: RestoredArticlePayload, revisionNumber: number) => void;
}) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<RevisionSummaryItem[]>([]);
  const [latestRevisionNumber, setLatestRevisionNumber] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [detail, setDetail] = useState<RevisionDetailPayload | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [compareLocale, setCompareLocale] = useState<"en" | "bn">("en");
  const [restoreTarget, setRestoreTarget] = useState<RevisionSummaryItem | null>(
    null,
  );
  const [restoring, setRestoring] = useState(false);

  const loadRevisions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/news/${articleId}/revisions?page=${page}&limit=8`,
        { cache: "no-store" },
      );
      const payload = await res.json();
      if (!res.ok) {
        setError(payload?.error?.message || "Failed to load revision history.");
        setItems([]);
        return;
      }
      setItems(payload.data ?? []);
      setLatestRevisionNumber(payload.latestRevisionNumber ?? 0);
      setTotalPages(Math.max(1, payload.pagination?.totalPages ?? 1));
    } catch {
      setError("Unable to load revision history.");
    } finally {
      setLoading(false);
    }
  }, [articleId, page]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadRevisions();
    }, 0);
    return () => clearTimeout(id);
  }, [loadRevisions, refreshKey]);

  async function openPreview(revisionId: string) {
    setLoadingDetail(true);
    try {
      const res = await fetch(
        `/api/news/${articleId}/revisions/${revisionId}`,
        { cache: "no-store" },
      );
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to load revision.");
        return;
      }
      setDetail(payload.data);
    } catch {
      pushToast("error", "Network error loading revision preview.");
    } finally {
      setLoadingDetail(false);
    }
  }

  async function handleConfirmRestore() {
    if (!restoreTarget) return;
    setRestoring(true);
    try {
      const res = await fetch(
        `/api/news/${articleId}/revisions/${restoreTarget.id}/restore`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        },
      );
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to restore revision.");
        return;
      }
      pushToast(
        "success",
        `Restored revision #${restoreTarget.revisionNumber} as a new version.`,
      );
      const restoredNum = restoreTarget.revisionNumber;
      setRestoreTarget(null);
      setDetail(null);
      onRestored(payload.data.article, restoredNum);
      await loadRevisions();
    } catch {
      pushToast("error", "Network error while restoring revision.");
    } finally {
      setRestoring(false);
    }
  }

  return (
    <section
      aria-labelledby="revision-history-heading"
      className="border border-border bg-bg p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div>
          <h2
            id="revision-history-heading"
            className="font-serif text-lg font-bold text-ink"
          >
            Revision History
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Automatic snapshots of editorial changes. Restoring preserves history by creating a new revision.
          </p>
        </div>
        {latestRevisionNumber > 0 && (
          <span className="border border-border-strong bg-surface px-2.5 py-1 text-[11px] font-bold tracking-wider text-ink uppercase">
            Latest: #{latestRevisionNumber}
          </span>
        )}
      </div>

      <div className="mt-4">
        {loading ? (
          <TableSkeleton rows={4} />
        ) : error ? (
          <div className="border border-brand/40 bg-bg p-4 text-xs text-ink-secondary">
            <span>{error}</span>
            <AdminButton
              type="button"
              variant="secondary"
              size="sm"
              className="ml-3"
              onClick={() => void loadRevisions()}
            >
              Retry
            </AdminButton>
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            title="No revisions recorded yet"
            description="Revisions are created automatically whenever meaningful editorial changes are saved."
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    <th className="py-2 pr-3">Revision</th>
                    <th className="py-2 pr-3">Editor</th>
                    <th className="py-2 pr-3">Date &amp; Time</th>
                    <th className="py-2 pr-3">Summary</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((item) => {
                    const isCurrent = item.revisionNumber === latestRevisionNumber;
                    return (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono font-bold text-ink">
                              #{item.revisionNumber}
                            </span>
                            {isCurrent && (
                              <span className="bg-brand px-1.5 py-0.5 text-[10px] font-bold text-white uppercase">
                                Current
                              </span>
                            )}
                            {item.isInitial && (
                              <span className="border border-border-strong bg-surface px-1.5 py-0.5 text-[10px] font-bold text-ink-secondary uppercase">
                                Initial
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="font-semibold text-ink">
                            {item.editorName}
                          </div>
                          <div className="text-[10px] text-ink-muted uppercase">
                            {item.editorRole.replace(/_/g, " ")}
                          </div>
                        </td>
                        <td className="py-2.5 pr-3 whitespace-nowrap text-ink-secondary">
                          {formatDateTime(item.createdAt)}
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="text-ink">{item.changeSummary}</div>
                          {item.reason && (
                            <div className="mt-0.5 text-[11px] text-ink-muted">
                              Note: {item.reason}
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <AdminButton
                              type="button"
                              variant="secondary"
                              size="sm"
                              disabled={loadingDetail}
                              onClick={() => void openPreview(item.id)}
                            >
                              Preview / Compare
                            </AdminButton>
                            {!isCurrent && (
                              <AdminButton
                                type="button"
                                variant="danger"
                                size="sm"
                                onClick={() => setRestoreTarget(item)}
                              >
                                Restore
                              </AdminButton>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <PaginationBar
              page={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      {detail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="revision-preview-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto border border-border-strong border-t-4 border-t-brand bg-bg p-6 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div>
                <h3
                  id="revision-preview-title"
                  className="font-serif text-xl font-bold text-ink"
                >
                  Revision #{detail.revision.revisionNumber} Comparison
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Saved by {detail.revision.editorName} on{" "}
                  {formatDateTime(detail.revision.createdAt)} ·{" "}
                  {detail.revision.changeSummary}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCompareLocale("en")}
                  className={`px-3 py-1 text-xs font-bold uppercase ${
                    compareLocale === "en"
                      ? "bg-brand text-white"
                      : "border border-border-strong text-ink"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setCompareLocale("bn")}
                  className={`px-3 py-1 text-xs font-bold uppercase ${
                    compareLocale === "bn"
                      ? "bg-brand text-white"
                      : "border border-border-strong text-ink"
                  }`}
                >
                  বাংলা
                </button>
                <AdminButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setDetail(null)}
                >
                  Close
                </AdminButton>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-3 border border-border bg-surface p-4">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="text-xs font-bold tracking-wider text-brand uppercase">
                    Selected Revision #{detail.revision.revisionNumber}
                  </span>
                  <StatusBadge value={detail.revision.snapshot.status} />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Title ({compareLocale.toUpperCase()})
                  </div>
                  <div className="mt-0.5 font-serif text-base font-bold text-ink">
                    {detail.revision.snapshot.title?.[compareLocale] || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Slug / Excerpt
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    /{compareLocale}/news/
                    {detail.revision.snapshot.slug?.[compareLocale] || "—"}
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {detail.revision.snapshot.excerpt?.[compareLocale] || "—"}
                  </p>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Flags &amp; Image
                  </div>
                  <div className="mt-1 text-xs text-ink-secondary">
                    Breaking:{" "}
                    <strong>
                      {detail.revision.snapshot.isBreaking ? "Yes" : "No"}
                    </strong>{" "}
                    · Featured:{" "}
                    <strong>
                      {detail.revision.snapshot.isFeatured ? "Yes" : "No"}
                    </strong>
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] text-ink-muted">
                    {detail.revision.snapshot.featuredImage}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Article Body
                  </div>
                  <div
                    className="prose prose-sm mt-1 max-h-64 max-w-none overflow-y-auto border border-border bg-bg p-3 text-xs text-ink"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeEditorialHtml(
                        detail.revision.snapshot.content?.[compareLocale] ||
                          "<p>No content in this locale.</p>",
                      ),
                    }}
                  />
                </div>
              </div>

              <div className="space-y-3 border border-border bg-bg p-4">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="text-xs font-bold tracking-wider text-ink uppercase">
                    Current Article Version
                  </span>
                  <StatusBadge value={detail.current.status} />
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Title ({compareLocale.toUpperCase()})
                  </div>
                  <div className="mt-0.5 font-serif text-base font-bold text-ink">
                    {detail.current.title?.[compareLocale] || "—"}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Slug / Excerpt
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-ink-muted">
                    /{compareLocale}/news/
                    {detail.current.slug?.[compareLocale] || "—"}
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">
                    {detail.current.excerpt?.[compareLocale] || "—"}
                  </p>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Flags &amp; Image
                  </div>
                  <div className="mt-1 text-xs text-ink-secondary">
                    Breaking:{" "}
                    <strong>{detail.current.isBreaking ? "Yes" : "No"}</strong>{" "}
                    · Featured:{" "}
                    <strong>{detail.current.isFeatured ? "Yes" : "No"}</strong>
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] text-ink-muted">
                    {detail.current.featuredImage}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-ink-muted uppercase">
                    Article Body
                  </div>
                  <div
                    className="prose prose-sm mt-1 max-h-64 max-w-none overflow-y-auto border border-border bg-surface p-3 text-xs text-ink"
                    dangerouslySetInnerHTML={{
                      __html: sanitizeEditorialHtml(
                        detail.current.content?.[compareLocale] ||
                          "<p>No content in this locale.</p>",
                      ),
                    }}
                  />
                </div>
              </div>
            </div>

            {detail.revision.revisionNumber !== latestRevisionNumber && (
              <div className="mt-5 flex justify-end border-t border-border pt-4">
                <AdminButton
                  type="button"
                  variant="primary"
                  onClick={() =>
                    setRestoreTarget({
                      id: detail.revision.id,
                      revisionNumber: detail.revision.revisionNumber,
                      isInitial: detail.revision.isInitial,
                      changeSummary: detail.revision.changeSummary,
                      reason: detail.revision.reason,
                      editorName: detail.revision.editorName,
                      editorRole: detail.revision.editorRole,
                      createdAt: detail.revision.createdAt,
                    })
                  }
                >
                  Restore Revision #{detail.revision.revisionNumber}
                </AdminButton>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(restoreTarget)}
        title={`Restore Revision #${restoreTarget?.revisionNumber ?? ""}`}
        message="This will preserve your current article state as a new revision, then apply the selected revision's content as the latest version."
        confirmLabel="Restore Revision"
        danger
        loading={restoring}
        onCancel={() => setRestoreTarget(null)}
        onConfirm={handleConfirmRestore}
      />
    </section>
  );
}
