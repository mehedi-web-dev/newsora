import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canUploadMedia } from "@/lib/permissions/rbac";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { MediaModel } from "@/models/Media";
import {
  createCloudinaryUploadSignature,
  registerUploadedMedia,
  validateMediaUploadMetadata,
} from "@/services/media.service";

const signRequestSchema = z.object({
  action: z.literal("sign"),
  mimeType: z.string().min(1),
  bytes: z.number().int().positive(),
  filename: z.string().min(1),
  folder: z.string().trim().min(1).max(80).optional(),
});

const registerRequestSchema = z.object({
  action: z.literal("register"),
  publicId: z.string().min(1),
  url: z.string().url(),
  secureUrl: z.string().url(),
  format: z.string().min(1),
  bytes: z.number().int().positive(),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  mimeType: z.string().min(1),
  originalFilename: z.string().min(1),
  altText: z.string().optional(),
});

const mediaPostSchema = z.discriminatedUnion("action", [
  signRequestSchema,
  registerRequestSchema,
]);

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    if (!canUploadMedia(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions to view media.");
    }

    await connectToDatabase();
    const items = await MediaModel.find().sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({ data: items });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    if (!canUploadMedia(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions to upload media.");
    }

    const body = await request.json();
    const parsed = mediaPostSchema.parse(body);

    if (parsed.action === "sign") {
      validateMediaUploadMetadata({
        mimeType: parsed.mimeType,
        bytes: parsed.bytes,
        filename: parsed.filename,
      });
      const signed = createCloudinaryUploadSignature(parsed.folder);
      return NextResponse.json({ data: signed });
    }

    const media = await registerUploadedMedia(parsed, user);
    return NextResponse.json({ data: media }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
