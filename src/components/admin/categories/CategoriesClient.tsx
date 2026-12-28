"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  ConfirmDialog,
  EmptyState,
  StatusBadge,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";

interface CategoryRow {
  _id: string;
  name: { bn?: string; en?: string };
  slug: { bn?: string; en?: string };
  description?: { bn?: string; en?: string };
  image?: string;
  status: "ACTIVE" | "ARCHIVED";
  sortOrder: number;
}

export function CategoriesClient({ canDelete }: { canDelete: boolean }) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [slugEn, setSlugEn] = useState("");
  const [slugBn, setSlugBn] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descBn, setDescBn] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [status, setStatus] = useState<"ACTIVE" | "ARCHIVED">("ACTIVE");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/categories");
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to load categories.");
        return;
      }
      setItems(payload.data ?? []);
    } catch {
      pushToast("error", "Unable to reach /api/categories.");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadCategories();
    }, 0);
    return () => clearTimeout(id);
  }, [loadCategories]);

  function resetForm() {
    setEditingId(null);
    setNameEn("");
    setNameBn("");
    setSlugEn("");
    setSlugBn("");
    setDescEn("");
    setDescBn("");
    setSortOrder("0");
    setStatus("ACTIVE");
  }

  function startEdit(cat: CategoryRow) {
    setEditingId(cat._id);
    setNameEn(cat.name?.en ?? "");
    setNameBn(cat.name?.bn ?? "");
    setSlugEn(cat.slug?.en ?? "");
    setSlugBn(cat.slug?.bn ?? "");
    setDescEn(cat.description?.en ?? "");
    setDescBn(cat.description?.bn ?? "");
    setSortOrder(String(cat.sortOrder ?? 0));
    setStatus(cat.status ?? "ACTIVE");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = editingId
        ? `/api/categories/${editingId}`
        : "/api/categories";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: {
            ...(nameEn.trim() ? { en: nameEn.trim() } : {}),
            ...(nameBn.trim() ? { bn: nameBn.trim() } : {}),
          },
          slug: {
            ...(slugEn.trim() ? { en: slugEn.trim() } : {}),
            ...(slugBn.trim() ? { bn: slugBn.trim() } : {}),
          },
          description: {
            ...(descEn.trim() ? { en: descEn.trim() } : {}),
            ...(descBn.trim() ? { bn: descBn.trim() } : {}),
          },
          sortOrder: Number(sortOrder) || 0,
          ...(editingId ? { status } : {}),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to save category.");
        return;
      }

      pushToast("success", editingId ? "Category updated." : "Category created.");
      resetForm();
      loadCategories();
    } catch {
      pushToast("error", "Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/categories/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Cannot delete category.");
        return;
      }
      pushToast("success", "Category deleted.");
      setDeleteTarget(null);
      loadCategories();
    } catch {
      pushToast("error", "Network error.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 border border-border bg-bg p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-lg font-bold text-ink">
            {editingId ? "Edit Category" : "Create Category"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">Name (EN)</label>
            <AdminInput value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">Name (BN)</label>
            <AdminInput value={nameBn} onChange={(e) => setNameBn(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">Slug (EN)</label>
            <AdminInput value={slugEn} onChange={(e) => setSlugEn(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">Slug (BN)</label>
            <AdminInput value={slugBn} onChange={(e) => setSlugBn(e.target.value)} />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase">
            Description (EN)
          </label>
          <AdminTextarea
            rows={2}
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase">
            Description (BN)
          </label>
          <AdminTextarea
            rows={2}
            value={descBn}
            onChange={(e) => setDescBn(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">
              Sort Order
            </label>
            <AdminInput
              type="number"
              min={0}
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </div>
          {editingId && (
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Status
              </label>
              <AdminSelect
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "ACTIVE" | "ARCHIVED")
                }
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </AdminSelect>
            </div>
          )}
        </div>

        <AdminButton type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
        </AdminButton>
      </form>

      <div className="lg:col-span-7">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No categories found"
            description="Create your first bilingual news category."
          />
        ) : (
          <div className="border border-border bg-bg p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    <th className="py-2 pr-3">Name (EN / BN)</th>
                    <th className="py-2 pr-3">Slugs</th>
                    <th className="py-2 pr-3">Order</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((cat) => (
                    <tr key={cat._id}>
                      <td className="py-3 pr-3 font-semibold text-ink">
                        {cat.name?.en || "—"} / {cat.name?.bn || "—"}
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px] text-ink-secondary">
                        {cat.slug?.en || "—"} · {cat.slug?.bn || "—"}
                      </td>
                      <td className="py-3 pr-3">{cat.sortOrder}</td>
                      <td className="py-3 pr-3">
                        <StatusBadge value={cat.status} />
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <AdminButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => startEdit(cat)}
                          >
                            Edit
                          </AdminButton>
                          {canDelete && (
                            <AdminButton
                              type="button"
                              variant="danger"
                              size="sm"
                              onClick={() => setDeleteTarget(cat)}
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
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Category"
        message={`Delete "${deleteTarget?.name?.en || deleteTarget?.name?.bn}"? Categories referenced by articles cannot be deleted.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
