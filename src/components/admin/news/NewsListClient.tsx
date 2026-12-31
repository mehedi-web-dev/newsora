"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AdminButton,
  AdminInput,
  AdminSelect,
  ConfirmDialog,
  EmptyState,
  PaginationBar,
  StatusBadge,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import type { EditorOptionItem } from "@/components/admin/editor/NewsEditorForm";
import { ARTICLE_STATUSES } from "@/types/backend";

const REQUEST_TIMEOUT_MS = 15000;

interface NewsRow {
  _id: string;
  title?: { bn?: string; en?: string };
  excerpt?: { bn?: string; en?: string };
  status: string;
  availableLocales?: string[];
  updatedAt?: string;
  category?: { name?: { bn?: string; en?: string } };
  author?: { name?: { bn?: string; en?: string } };
}

interface NewsApiPayload {
  data?: NewsRow[];
  pagination?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
  error?: {
    code?: string;
    message?: string;
  };
}

function parseJsonSafely(rawText: string): NewsApiPayload | null {
  if (!rawText.trim()) return null;
  try {
    return JSON.parse(rawText) as NewsApiPayload;
  } catch {
    return null;
  }
}

export function NewsListClient({
  categories,
  authors,
  canDelete,
}: {
  categories: EditorOptionItem[];
  authors: EditorOptionItem[];
  canDelete: boolean;
}) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<NewsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [author, setAuthor] = useState("");
  const [locale, setLocale] = useState("");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [deleteTarget, setDeleteTarget] = useState<NewsRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const abortControllerRef = useRef<AbortController | null>(null);
  const requestIdRef = useRef(0);

  const hasActiveFilters = Boolean(
    search.trim() || status || category || author || locale,
  );

  const loadNews = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    const currentRequestId = ++requestIdRef.current;

    let timedOut = false;
    const timeoutId = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    setLoading(true);
    setError(null);

    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: "10",
        sort,
      });
      if (search.trim()) qs.set("search", search.trim());
      if (status) qs.set("status", status);
      if (category) qs.set("category", category);
      if (author) qs.set("author", author);
      if (locale) qs.set("locale", locale);

      const res = await fetch(`/api/news?${qs.toString()}`, {
        cache: "no-store",
        signal: controller.signal,
      });
      const rawText = await res.text();
      const payload = parseJsonSafely(rawText);

      if (currentRequestId !== requestIdRef.current) return;

      if (!res.ok) {
        const message =
          res.status === 401
            ? "Your admin session has expired. Please sign in again."
            : payload?.error?.message ||
              `Failed to load articles (HTTP ${res.status}).`;
        setError(message);
        setItems([]);
        setTotalPages(1);
        pushToast("error", message);
        return;
      }

      if (!payload || !Array.isArray(payload.data)) {
        const message = "Received an unexpected response from /api/news.";
        setError(message);
        setItems([]);
        setTotalPages(1);
        pushToast("error", message);
        return;
      }

      setItems(payload.data);
      setTotalPages(Math.max(1, payload.pagination?.totalPages ?? 1));
    } catch (err) {
      if (currentRequestId !== requestIdRef.current) return;
      if (err instanceof DOMException && err.name === "AbortError" && !timedOut) {
        return;
      }

      const message = timedOut
        ? "Request timed out while loading articles. Please try again."
        : "Unable to reach /api/news. Check your connection and try again.";
      setError(message);
      setItems([]);
      setTotalPages(1);
      pushToast("error", message);
    } finally {
      window.clearTimeout(timeoutId);
      if (currentRequestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [page, sort, search, status, category, author, locale, pushToast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadNews();
    }, 0);
    return () => {
      clearTimeout(id);
      abortControllerRef.current?.abort();
    };
  }, [loadNews]);

  function clearFilters() {
    setSearch("");
    setStatus("");
    setCategory("");
    setAuthor("");
    setLocale("");
    setSort("newest");
    setPage(1);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/news/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Delete failed.");
        return;
      }
      pushToast("success", "Article deleted.");
      setDeleteTarget(null);
      loadNews();
    } catch {
      pushToast("error", "Network error while deleting article.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 border border-border bg-bg p-4 sm:grid-cols-2 lg:grid-cols-6">
        <AdminInput
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search headlines..."
        />
        <AdminSelect
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          {ARTICLE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st.replace(/_/g, " ")}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          value={author}
          onChange={(e) => {
            setAuthor(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Authors</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </AdminSelect>
        <AdminSelect
          value={locale}
          onChange={(e) => {
            setLocale(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Languages</option>
          <option value="bn">Bengali (BN)</option>
          <option value="en">English (EN)</option>
        </AdminSelect>
        <AdminSelect
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as "newest" | "oldest");
            setPage(1);
          }}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </AdminSelect>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : error ? (
        <div
          role="alert"
          className="border border-brand/40 bg-bg p-6 text-center"
        >
          <h3 className="font-serif text-lg font-bold text-ink">
            Unable to load articles
          </h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-secondary">
            {error}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <AdminButton
              type="button"
              variant="primary"
              onClick={() => void loadNews()}
            >
              Retry
            </AdminButton>
            {error.includes("session has expired") && (
              <Link
                href="/admin/login"
                className="inline-flex h-10 items-center border border-border-strong px-4 text-xs font-bold text-ink uppercase hover:border-ink"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={
            hasActiveFilters
              ? "No articles match your filters"
              : "No articles found"
          }
          description={
            hasActiveFilters
              ? "Adjust your search or filter criteria, or create a new editorial draft."
              : "The editorial database currently has no articles. Write your first article to get started."
          }
          action={
            <div className="flex flex-wrap items-center justify-center gap-3">
              {hasActiveFilters && (
                <AdminButton
                  type="button"
                  variant="secondary"
                  onClick={clearFilters}
                >
                  Clear Filters
                </AdminButton>
              )}
              <Link
                href="/admin/news/create"
                className="inline-flex h-10 items-center bg-brand px-4 text-xs font-bold text-white uppercase"
              >
                + Write Article
              </Link>
            </div>
          }
        />
      ) : (
        <div className="border border-border bg-bg p-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                  <th className="py-2.5 pr-4">Headline</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Author</th>
                  <th className="py-2.5 pr-4">Locales</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((item) => (
                  <tr key={item._id}>
                    <td className="py-3 pr-4 font-semibold text-ink">
                      {item.title?.en || item.title?.bn || "Untitled"}
                    </td>
                    <td className="py-3 pr-4 text-ink-secondary">
                      {item.category?.name?.en || item.category?.name?.bn || "—"}
                    </td>
                    <td className="py-3 pr-4 text-ink-secondary">
                      {item.author?.name?.en || item.author?.name?.bn || "—"}
                    </td>
                    <td className="py-3 pr-4 font-mono text-[11px] uppercase">
                      {(item.availableLocales ?? []).join(", ") || "—"}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge value={item.status} />
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/news/${item._id}/edit`}
                          className="border border-border-strong px-2.5 py-1 font-bold text-ink hover:border-brand hover:text-brand"
                        >
                          Edit
                        </Link>
                        {canDelete && (
                          <AdminButton
                            type="button"
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteTarget(item)}
                          >
                            Delete
                          </AdminButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article"
        message={`Are you sure you want to permanently delete "${
          deleteTarget?.title?.en || deleteTarget?.title?.bn || "this article"
        }"?`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
