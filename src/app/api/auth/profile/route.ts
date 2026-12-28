import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { UserModel } from "@/models/User";
import { recordAuditLog } from "@/services/audit.service";

const updateProfileSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    avatar: z.string().trim().url().or(z.literal("")).optional(),
    currentPassword: z.string().min(8).max(128).optional(),
    newPassword: z.string().min(10).max(128).optional(),
  })
  .refine(
    (data) => {
      if (data.newPassword && !data.currentPassword) return false;
      return true;
    },
    { message: "Current password is required to set a new password." },
  );

export async function PATCH(request: Request) {
  try {
    verifyCsrfOrigin(request);
    const actor = await requireAuthenticatedUser();
    const body = await request.json();
    const parsed = updateProfileSchema.parse(body);

    await connectToDatabase();
    const user = await UserModel.findById(actor.id).select("+passwordHash");
    if (!user) {
      throw new AppError(404, "NOT_FOUND", "User account not found.");
    }

    if (parsed.name !== undefined) {
      user.name = parsed.name;
    }

    if (parsed.avatar !== undefined) {
      user.avatar = parsed.avatar || undefined;
    }

    if (parsed.newPassword && parsed.currentPassword) {
      const valid = await verifyPassword(parsed.currentPassword, user.passwordHash);
      if (!valid) {
        throw new AppError(
          400,
          "INVALID_CURRENT_PASSWORD",
          "Current password is incorrect.",
        );
      }
      user.passwordHash = await hashPassword(parsed.newPassword);
    }

    await user.save();

    await recordAuditLog({
      actorId: actor.id,
      actorRole: actor.role,
      action: "PROFILE_UPDATE",
      resourceType: "USER",
      resourceId: actor.id,
    });

    return NextResponse.json({ data: user.toJSON() });
  } catch (error) {
    return handleApiError(error);
  }
}
