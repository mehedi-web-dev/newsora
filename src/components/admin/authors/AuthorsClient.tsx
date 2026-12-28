"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AdminButton,
  AdminInput,
  AdminTextarea,
  ConfirmDialog,
  EmptyState,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";

interface AuthorRow {
  _id: string;
  name: { bn?: string; en?: string };
  slug: { bn?: string; en?: string };
  designation?: { bn?: string; en?: string };
  biography?: { bn?: string; en?: string };
  initials?: string;
  avatar?: string;
  social?: { x?: string; email?: string };
}

export function AuthorsClient({ canDelete = false }: { canDelete?: boolean }) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<AuthorRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nameEn, setNameEn] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [slugEn, setSlugEn] = useState("");
  const [slugBn, setSlugBn] = useState("");
  const [roleEn, setRoleEn] = useState("");
  const [roleBn, setRoleBn] = useState("");
  const [bioEn, setBioEn] = useState("");
  const [bioBn, setBioBn] = useState("");
  const [initials, setInitials] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AuthorRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAuthors = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/authors");
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to load authors.");
        return;
      }
      setItems(payload.data ?? []);
    } catch {
      pushToast("error", "Unable to reach /api/authors.");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadAuthors();
    }, 0);
    return () => clearTimeout(id);
  }, [loadAuthors]);

  function resetForm() {
    setEditingId(null);
    setNameEn("");
    setNameBn("");
    setSlugEn("");
    setSlugBn("");
    setRoleEn("");
    setRoleBn("");
    setBioEn("");
    setBioBn("");
    setInitials("");
    setEmail("");
  }

  function startEdit(author: AuthorRow) {
    setEditingId(author._id);
    setNameEn(author.name?.en ?? "");
    setNameBn(author.name?.bn ?? "");
    setSlugEn(author.slug?.en ?? "");
    setSlugBn(author.slug?.bn ?? "");
    setRoleEn(author.designation?.en ?? "");
    setRoleBn(author.designation?.bn ?? "");
    setBioEn(author.biography?.en ?? "");
    setBioBn(author.biography?.bn ?? "");
    setInitials(author.initials ?? "");
    setEmail(author.social?.email ?? "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = editingId ? `/api/authors/${editingId}` : "/api/authors";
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
          designation: {
            ...(roleEn.trim() ? { en: roleEn.trim() } : {}),
            ...(roleBn.trim() ? { bn: roleBn.trim() } : {}),
          },
          biography: {
            ...(bioEn.trim() ? { en: bioEn.trim() } : {}),
            ...(bioBn.trim() ? { bn: bioBn.trim() } : {}),
          },
          ...(initials.trim() ? { initials: initials.trim() } : {}),
          ...(email.trim() ? { social: { email: email.trim() } } : {}),
        }),
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to save author.");
        return;
      }

      pushToast("success", editingId ? "Author updated." : "Author created.");
      resetForm();
      loadAuthors();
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
      const res = await fetch(`/api/authors/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Cannot delete author.");
        return;
      }
      pushToast("success", "Author deleted.");
      setDeleteTarget(null);
      loadAuthors();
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
            {editingId ? "Edit Author" : "Create Author"}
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
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">
              Designation (EN)
            </label>
            <AdminInput value={roleEn} onChange={(e) => setRoleEn(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">
              Designation (BN)
            </label>
            <AdminInput value={roleBn} onChange={(e) => setRoleBn(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">Initials</label>
            <AdminInput
              maxLength={4}
              value={initials}
              onChange={(e) => setInitials(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold uppercase">
              Contact Email
            </label>
            <AdminInput
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold uppercase">
            Biography (EN)
          </label>
          <AdminTextarea
            rows={2}
            value={bioEn}
            onChange={(e) => setBioEn(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold uppercase">
            Biography (BN)
          </label>
          <AdminTextarea
            rows={2}
            value={bioBn}
            onChange={(e) => setBioBn(e.target.value)}
          />
        </div>

        <AdminButton type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : editingId ? "Update Author" : "Create Author"}
        </AdminButton>
      </form>

      <div className="lg:col-span-7">
        {loading ? (
          <TableSkeleton rows={5} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No authors found"
            description="Add bilingual journalist and contributor profiles."
          />
        ) : (
          <div className="border border-border bg-bg p-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-border text-[11px] font-bold tracking-wider text-ink-muted uppercase">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Designation</th>
                    <th className="py-2 pr-3">Slugs</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((author) => (
                    <tr key={author._id}>
                      <td className="py-3 pr-3 font-semibold text-ink">
                        {author.name?.en || "—"} / {author.name?.bn || "—"}
                      </td>
                      <td className="py-3 pr-3 text-ink-secondary">
                        {author.designation?.en || author.designation?.bn || "—"}
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px] text-ink-muted">
                        {author.slug?.en || author.slug?.bn || "—"}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <AdminButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => startEdit(author)}
                          >
                            Edit
                          </AdminButton>
                          {canDelete && (
                            <AdminButton
                              type="button"
                              variant="danger"
                              size="sm"
                              onClick={() => setDeleteTarget(author)}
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
        title="Delete Author"
        message={`Delete "${deleteTarget?.name?.en || deleteTarget?.name?.bn}"? Authors referenced by articles cannot be deleted.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
