"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminTextarea,
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { sanitizeEditorialHtml } from "@/lib/security/sanitize";

interface ReviewArticle {
  _id: string;
  title?: { bn?: string; en?: string };
  excerpt?: { bn?: string; en?: string };
  content?: { bn?: string; en?: string };
  status: string;
  updatedAt?: string;
  author?: { name?: { bn?: string; en?: string } };
  category?: { name?: { bn?: string; en?: string } };
  reviewHistory?: Array<{
    action: string;
    actorRole: string;
    note?: string;
    at: string;
  }>;
}

export function ReviewQueueClient() {
  const { pushToast } = useToast();
  const [tab, setTab] = useState<"PENDING_REVIEW" | "APPROVED">("PENDING_REVIEW");
  const [items, setItems] = useState<ReviewArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewItem, setPreviewItem] = useState<ReviewArticle | null>(null);
  const [rejectTarget, setRejectTarget] = useState<ReviewArticle | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [scheduleTarget, setScheduleTarget] = useState<ReviewArticle | null>(null);
  const [scheduleDateTime, setScheduleDateTime] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/news?status=${tab}&limit=25`, {
        cache: "no-store",
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to load review queue.");
        setItems([]);
        return;
      }
      setItems(payload.data ?? []);
    } catch {
      pushToast("error", "Unable to reach /api/news.");
    } finally {
      setLoading(false);
    }
  }, [tab, pushToast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadQueue();
    }, 0);
    return () => clearTimeout(id);
  }, [loadQueue]);

  async function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!scheduleTarget || !scheduleDateTime) {
      pushToast("error", "Please select a future date and time.");
      return;
    }

    setBusyId(scheduleTarget._id);
    try {
      const res = await fetch(`/api/news/${scheduleTarget._id}/schedule`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduledAt: new Date(scheduleDateTime).toISOString(),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to schedule article.");
        return;
      }
      pushToast("success", "Article scheduled for future publication.");
      setScheduleTarget(null);
      setScheduleDateTime("");
      loadQueue();
    } catch {
      pushToast("error", "Network error.");
    } finally {
      setBusyId(null);
    }
  }

  async function runAction(id: string, action: "approve" | "publish") {
    setBusyId(id);
    try {
      const res = await fetch(`/api/news/${id}/${action}`, { method: "POST" });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || `Failed to ${action} article.`);
        return;
      }
      pushToast(
        "success",
        action === "approve" ? "Article approved." : "Article published live.",
      );
      setPreviewItem(null);
      loadQueue();
    } catch {
      pushToast("error", "Network error.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget || rejectReason.trim().length < 5) {
      pushToast("error", "Please enter a rejection reason (min 5 characters).");
      return;
    }

    setBusyId(rejectTarget._id);
    try {
      const res = await fetch(`/api/news/${rejectTarget._id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to reject article.");
        return;
      }
      pushToast("info", "Article returned to author with feedback.");
      setRejectTarget(null);
      setRejectReason("");
      setPreviewItem(null);
      loadQueue();
    } catch {
      pushToast("error", "Network error.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex border-b border-border">
        <button
          type="button"
          onClick={() => setTab("PENDING_REVIEW")}
          className={`border-b-2 px-4 py-2 text-xs font-bold uppercase ${
            tab === "PENDING_REVIEW"
              ? "border-brand text-brand"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          Pending Review
        </button>
        <button
          type="button"
          onClick={() => setTab("APPROVED")}
          className={`border-b-2 px-4 py-2 text-xs font-bold uppercase ${
            tab === "APPROVED"
              ? "border-brand text-brand"
              : "border-transparent text-ink-muted hover:text-ink"
          }`}
        >
          Approved (Ready to Publish)
        </button>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          title={
            tab === "PENDING_REVIEW"
              ? "No pending submissions"
              : "No approved articles awaiting publication"
          }
          description="Submissions sent by journalists and contributors will appear here for editorial review."
        />
      ) : (
        <div className="divide-y divide-border border border-border bg-bg">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge value={item.status} />
                  <span className="text-xs font-semibold text-ink-muted">
                    {item.category?.name?.en || item.category?.name?.bn || "—"}
                  </span>
                </div>
                <h2 className="mt-1.5 font-serif text-lg font-bold text-ink">
                  {item.title?.en || item.title?.bn || "Untitled"}
                </h2>
                <p className="mt-1 text-xs text-ink-secondary">
                  By {item.author?.name?.en || item.author?.name?.bn || "—"} · Updated{" "}
                  {item.updatedAt ? new Date(item.updatedAt).toLocaleString() : ""}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <AdminButton
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setPreviewItem(item)}
                >
                  Preview
                </AdminButton>

                {tab === "PENDING_REVIEW" && (
                  <>
                    <AdminButton
                      type="button"
                      size="sm"
                      disabled={busyId === item._id}
                      onClick={() => runAction(item._id, "approve")}
                    >
                      Approve
                    </AdminButton>
                    <AdminButton
                      type="button"
                      variant="danger"
                      size="sm"
                      disabled={busyId === item._id}
                      onClick={() => setRejectTarget(item)}
                    >
                      Reject
                    </AdminButton>
                  </>
                )}

                {tab === "APPROVED" && (
                  <>
                    <AdminButton
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={busyId === item._id}
                      onClick={() => setScheduleTarget(item)}
                    >
                      Schedule
                    </AdminButton>
                    <AdminButton
                      type="button"
                      size="sm"
                      disabled={busyId === item._id}
                      onClick={() => runAction(item._id, "publish")}
                    >
                      Publish Live
                    </AdminButton>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Article preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto border border-border-strong border-t-4 border-t-brand bg-bg p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <StatusBadge value={previewItem.status} />
              <AdminButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPreviewItem(null)}
              >
                Close
              </AdminButton>
            </div>
            <h3 className="mt-4 font-serif text-2xl font-bold text-ink">
              {previewItem.title?.en || previewItem.title?.bn}
            </h3>
            <p className="mt-2 text-sm text-ink-secondary">
              {previewItem.excerpt?.en || previewItem.excerpt?.bn}
            </p>
            <div
              className="mt-4 border-t border-border pt-4 text-sm leading-relaxed text-ink"
              dangerouslySetInnerHTML={{
                __html: sanitizeEditorialHtml(
                  previewItem.content?.en ||
                    previewItem.content?.bn ||
                    "<p>No body text.</p>",
                ),
              }}
            />

            {previewItem.reviewHistory && previewItem.reviewHistory.length > 0 && (
              <div className="mt-6 border-t border-border pt-4">
                <h4 className="text-xs font-bold tracking-wider text-ink-muted uppercase">
                  Review History
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs">
                  {previewItem.reviewHistory.map((h, i) => (
                    <li key={i} className="text-ink-secondary">
                      <strong className="text-ink">{h.action}</strong> ({h.actorRole})
                      {h.note ? ` — "${h.note}"` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {rejectTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reject article"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={handleReject}
            className="w-full max-w-md border border-border-strong border-t-4 border-t-brand bg-bg p-6"
          >
            <h3 className="font-serif text-xl font-bold text-ink">
              Return Article for Revision
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Provide clear editorial feedback for the reporter.
            </p>
            <AdminTextarea
              rows={4}
              required
              minLength={5}
              className="mt-4"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Explain what needs revision..."
            />
            <div className="mt-4 flex justify-end gap-2">
              <AdminButton
                type="button"
                variant="secondary"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason("");
                }}
              >
                Cancel
              </AdminButton>
              <AdminButton type="submit" disabled={busyId === rejectTarget._id}>
                Submit Feedback
              </AdminButton>
            </div>
          </form>
        </div>
      )}

      {scheduleTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Schedule article"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          <form
            onSubmit={handleSchedule}
            className="w-full max-w-md border border-border-strong border-t-4 border-t-brand bg-bg p-6"
          >
            <h3 className="font-serif text-xl font-bold text-ink">
              Schedule Publication
            </h3>
            <p className="mt-1 text-xs text-ink-muted">
              Choose a future date and time for automatic publishing.
            </p>
            <input
              type="datetime-local"
              required
              value={scheduleDateTime}
              onChange={(e) => setScheduleDateTime(e.target.value)}
              className="mt-4 h-10 w-full border border-border-strong bg-bg px-3 text-sm text-ink focus:border-brand focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <AdminButton
                type="button"
                variant="secondary"
                onClick={() => {
                  setScheduleTarget(null);
                  setScheduleDateTime("");
                }}
              >
                Cancel
              </AdminButton>
              <AdminButton type="submit" disabled={busyId === scheduleTarget._id}>
                Confirm Schedule
              </AdminButton>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
