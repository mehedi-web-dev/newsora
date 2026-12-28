"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AdminButton, AdminInput } from "@/components/admin/ui/AdminPrimitives";

interface MediaItem {
  _id?: string;
  id?: string;
  secureUrl: string;
  originalFilename: string;
  altText?: string;
}

export function MediaPickerModal({
  open,
  onSelect,
  onClose,
}: {
  open: boolean;
  onSelect: (url: string, alt?: string) => void;
  onClose: () => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [manualUrl, setManualUrl] = useState("");

  useEffect(() => {
    if (!open) return;
    let active = true;
    const id = setTimeout(() => {
      setLoading(true);
      fetch("/api/media")
        .then((res) => (res.ok ? res.json() : { data: [] }))
        .then((payload) => {
          if (active) setItems(payload.data ?? []);
        })
        .catch(() => {
          if (active) setItems([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 0);
    return () => {
      active = false;
      clearTimeout(id);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select media asset"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-2xl flex-col border border-border-strong border-t-4 border-t-brand bg-bg p-6">
        <div className="flex items-center justify-between border-b border-border pb-3">
          <h2 className="font-serif text-xl font-bold text-ink">
            Select Editorial Image
          </h2>
          <AdminButton type="button" variant="secondary" size="sm" onClick={onClose}>
            Close
          </AdminButton>
        </div>

        <div className="mt-4 flex gap-2 border-b border-border pb-4">
          <AdminInput
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            placeholder="Or paste /images/news/lead-infrastructure.svg or Cloudinary URL"
          />
          <AdminButton
            type="button"
            onClick={() => {
              if (manualUrl.trim()) {
                onSelect(manualUrl.trim());
                setManualUrl("");
                onClose();
              }
            }}
          >
            Use URL
          </AdminButton>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto">
          {loading ? (
            <p className="py-8 text-center text-xs text-ink-muted">
              Loading media library...
            </p>
          ) : items.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-muted">
              No uploaded media assets found. Upload images in Media Library or enter a path above.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {items.map((item) => {
                const key = item.id ?? item._id ?? item.secureUrl;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      onSelect(item.secureUrl, item.altText);
                      onClose();
                    }}
                    className="group border border-border bg-surface p-2 text-left transition-colors hover:border-brand"
                  >
                    <div className="aspect-video overflow-hidden bg-bg">
                      <Image
                        src={item.secureUrl}
                        alt={item.altText || item.originalFilename}
                        width={320}
                        height={180}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <p className="mt-1.5 truncate text-[11px] font-medium text-ink">
                      {item.originalFilename}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
