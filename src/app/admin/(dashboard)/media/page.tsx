import { MediaLibraryClient } from "@/components/admin/media/MediaLibraryClient";
import { getCloudinaryConfig } from "@/lib/db/env";

export const dynamic = "force-dynamic";

export default function AdminMediaPage() {
  const { configured } = getCloudinaryConfig();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Media Library
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Manage newsroom photography and assets via signed Cloudinary uploads.
        </p>
      </header>

      <MediaLibraryClient cloudinaryConfigured={configured} />
    </div>
  );
}
