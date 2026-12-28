"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  AdminButton,
  AdminInput,
  ConfirmDialog,
  EmptyState,
  PaginationBar,
  TableSkeleton,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";

interface MediaAsset {
  _id: string;
  publicId: string;
  secureUrl: string;
  originalFilename: string;
  format: string;
  bytes: number;
  createdAt?: string;
}

export function MediaLibraryClient({
  cloudinaryConfigured,
}: {
  cloudinaryConfigured: boolean;
}) {
  const { pushToast } = useToast();
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<MediaAsset | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadMedia = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/media");
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Failed to load media.");
        setItems([]);
        return;
      }
      setItems(payload.data ?? []);
    } catch {
      pushToast("error", "Unable to reach /api/media.");
    } finally {
      setLoading(false);
    }
  }, [pushToast]);

  useEffect(() => {
    const id = setTimeout(() => {
      void loadMedia();
    }, 0);
    return () => clearTimeout(id);
  }, [loadMedia]);

  async function handleFileUpload(file: File | undefined) {
    if (!file) return;
    if (!cloudinaryConfigured) {
      pushToast(
        "error",
        "Cloudinary credentials are not configured on the server.",
      );
      return;
    }

    setUploading(true);
    try {
      const signRes = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sign",
          mimeType: file.type,
          bytes: file.size,
          filename: file.name,
        }),
      });
      const signPayload = await signRes.json();
      if (!signRes.ok) {
        pushToast("error", signPayload?.error?.message || "Upload authorization failed.");
        return;
      }

      const { cloudName, apiKey, timestamp, folder, signature } = signPayload.data;
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", String(timestamp));
      formData.append("folder", folder);
      formData.append("signature", signature);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body: formData },
      );
      const uploaded = await uploadRes.json();
      if (!uploadRes.ok) {
        pushToast("error", uploaded?.error?.message || "Cloudinary upload failed.");
        return;
      }

      const regRes = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "register",
          publicId: uploaded.public_id,
          url: uploaded.url,
          secureUrl: uploaded.secure_url,
          format: uploaded.format,
          bytes: uploaded.bytes,
          width: uploaded.width,
          height: uploaded.height,
          mimeType: file.type,
          originalFilename: file.name,
        }),
      });
      if (!regRes.ok) {
        const regPayload = await regRes.json();
        pushToast("error", regPayload?.error?.message || "Failed to register media.");
        return;
      }

      pushToast("success", "Image uploaded and registered.");
      loadMedia();
    } catch {
      pushToast("error", "Network error during upload.");
    } finally {
      setUploading(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/media/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const payload = await res.json();
      if (!res.ok) {
        pushToast("error", payload?.error?.message || "Delete failed.");
        return;
      }
      pushToast("success", "Media asset deleted.");
      setDeleteTarget(null);
      loadMedia();
    } catch {
      pushToast("error", "Network error while deleting media.");
    } finally {
      setDeleting(false);
    }
  }

  const filtered = items.filter((item) =>
    item.originalFilename.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      {!cloudinaryConfigured && (
        <div className="border border-amber-700/40 border-l-4 border-l-amber-700 bg-amber-50 p-4 text-xs text-ink">
          <strong className="font-bold uppercase">
            Cloudinary Not Configured:
          </strong>{" "}
          Set <code>CLOUDINARY_CLOUD_NAME</code>, <code>CLOUDINARY_API_KEY</code>,
          and <code>CLOUDINARY_API_SECRET</code> in your server environment to enable live uploads.
        </div>
      )}

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFileUpload(e.dataTransfer.files?.[0]);
        }}
        className="flex flex-col items-center justify-center border-2 border-dashed border-border-strong bg-bg p-8 text-center"
      >
        <p className="font-serif text-base font-bold text-ink">
          Drag & drop an editorial image here
        </p>
        <p className="mt-1 text-xs text-ink-muted">
          JPEG, PNG, WebP, or AVIF up to 5 MB · Signed server-side upload
        </p>
        <label className="mt-4 inline-flex h-10 cursor-pointer items-center bg-brand px-4 text-xs font-bold tracking-wide text-white uppercase hover:bg-brand-dark">
          <span>{uploading ? "Uploading..." : "Select File"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => handleFileUpload(e.target.files?.[0])}
          />
        </label>
      </div>

      <div className="flex items-center justify-between gap-4">
        <AdminInput
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search uploaded filenames..."
          className="max-w-sm"
        />
        <span className="text-xs font-semibold text-ink-muted">
          {filtered.length} assets
        </span>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : paged.length === 0 ? (
        <EmptyState
          title="No media assets found"
          description="Uploaded Cloudinary images will appear here for use across articles."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {paged.map((item) => (
              <div
                key={item._id}
                className="flex flex-col border border-border bg-bg p-3"
              >
                <div className="aspect-video overflow-hidden bg-surface">
                  <Image
                    src={item.secureUrl}
                    alt={item.originalFilename}
                    width={400}
                    height={225}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </div>
                <p className="mt-2 truncate text-xs font-bold text-ink">
                  {item.originalFilename}
                </p>
                <p className="text-[11px] text-ink-muted">
                  {item.format.toUpperCase()} · {Math.round(item.bytes / 1024)} KB
                </p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-2">
                  <AdminButton
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(item.secureUrl);
                      pushToast("success", "Image URL copied.");
                    }}
                  >
                    Copy URL
                  </AdminButton>
                  <AdminButton
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => setDeleteTarget(item)}
                  >
                    Delete
                  </AdminButton>
                </div>
              </div>
            ))}
          </div>

          <PaginationBar
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Media Asset"
        message={`Delete "${deleteTarget?.originalFilename}"? Assets referenced by published articles cannot be deleted.`}
        confirmLabel="Delete"
        danger
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
