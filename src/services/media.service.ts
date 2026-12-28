import crypto from "node:crypto";
import { getCloudinaryConfig } from "@/lib/db/env";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canDeleteMedia, canUploadMedia } from "@/lib/permissions/rbac";
import { AppError } from "@/lib/security/errors";
import { MediaModel } from "@/models/Media";
import { NewsModel } from "@/models/News";
import { recordAuditLog } from "@/services/audit.service";
import type { AuthUser } from "@/types/backend";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateMediaUploadMetadata(input: {
  mimeType: string;
  bytes: number;
  filename: string;
}) {
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      input.mimeType as (typeof ALLOWED_IMAGE_MIME_TYPES)[number],
    )
  ) {
    throw new AppError(
      400,
      "UNSUPPORTED_MEDIA_TYPE",
      "Only JPEG, PNG, WebP, and AVIF images are permitted.",
    );
  }

  if (input.bytes <= 0 || input.bytes > MAX_IMAGE_BYTES) {
    throw new AppError(
      400,
      "FILE_TOO_LARGE",
      "Image size must be between 1 byte and 5 MB.",
    );
  }
}

export function createCloudinaryUploadSignature(folder = "newsora/editorial") {
  const config = getCloudinaryConfig();
  if (!config.configured) {
    throw new AppError(
      503,
      "CLOUDINARY_NOT_CONFIGURED",
      "Cloudinary credentials are not configured on the server.",
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}${config.apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(paramsToSign)
    .digest("hex");

  return {
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    folder,
    signature,
  };
}

export async function registerUploadedMedia(
  input: {
    publicId: string;
    url: string;
    secureUrl: string;
    format: string;
    bytes: number;
    width?: number;
    height?: number;
    mimeType: string;
    originalFilename: string;
    altText?: string;
  },
  user: AuthUser,
) {
  if (!canUploadMedia(user.role)) {
    throw new AppError(403, "FORBIDDEN", "Insufficient permissions to upload media.");
  }

  validateMediaUploadMetadata({
    mimeType: input.mimeType,
    bytes: input.bytes,
    filename: input.originalFilename,
  });

  const config = getCloudinaryConfig();
  if (
    config.configured &&
    !input.secureUrl.startsWith(`https://res.cloudinary.com/${config.cloudName}/`)
  ) {
    throw new AppError(
      400,
      "INVALID_MEDIA_ORIGIN",
      "Arbitrary remote media URLs are not permitted.",
    );
  }

  await connectToDatabase();
  const created = await MediaModel.create({
    ...input,
    uploadedBy: user.id,
  });

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: "MEDIA_REGISTER",
    resourceType: "MEDIA",
    resourceId: String(created._id),
  });

  return created.toJSON();
}

export async function deleteMediaRecord(id: string, user: AuthUser) {
  await connectToDatabase();
  const media = await MediaModel.findById(id);
  if (!media) {
    throw new AppError(404, "NOT_FOUND", "Media asset not found.");
  }

  if (!canDeleteMedia(user, String(media.uploadedBy))) {
    throw new AppError(403, "FORBIDDEN", "Cannot delete another user's media asset.");
  }

  const referencedInPublished = await NewsModel.countDocuments({
    status: "PUBLISHED",
    $or: [{ featuredImage: media.secureUrl }, { featuredImage: media.url }],
  });

  if (referencedInPublished > 0) {
    throw new AppError(
      409,
      "MEDIA_IN_USE",
      "Cannot delete media asset still referenced by published articles.",
    );
  }

  await media.deleteOne();

  await recordAuditLog({
    actorId: user.id,
    actorRole: user.role,
    action: "MEDIA_DELETE",
    resourceType: "MEDIA",
    resourceId: id,
  });

  return { deleted: true, id };
}
