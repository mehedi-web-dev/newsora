import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canAssignRole, canManageUsers } from "@/lib/permissions/rbac";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { objectIdSchema, updateUserSchema } from "@/lib/validation/schemas";
import { UserModel } from "@/models/User";
import { recordAuditLog } from "@/services/audit.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    verifyCsrfOrigin(request);
    const actor = await requireAuthenticatedUser();
    if (!canManageUsers(actor.role)) {
      throw new AppError(403, "FORBIDDEN", "Only administrators may update users.");
    }

    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const body = await request.json();
    const parsed = updateUserSchema.parse(body);

    await connectToDatabase();
    const target = await UserModel.findById(validId);
    if (!target) {
      throw new AppError(404, "NOT_FOUND", "User not found.");
    }

    if (target.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
      throw new AppError(
        403,
        "ROLE_ESCALATION_FORBIDDEN",
        "Only a Super Admin may modify a Super Admin account.",
      );
    }

    if (parsed.role && !canAssignRole(actor.role, parsed.role)) {
      throw new AppError(
        403,
        "ROLE_ESCALATION_FORBIDDEN",
        "You are not permitted to assign this role.",
      );
    }

    if (parsed.name !== undefined) target.name = parsed.name;
    if (parsed.role !== undefined) target.role = parsed.role;
    if (parsed.status !== undefined) target.status = parsed.status;
    if (parsed.avatar !== undefined) target.avatar = parsed.avatar;

    await target.save();

    await recordAuditLog({
      actorId: actor.id,
      actorRole: actor.role,
      action: "USER_UPDATE",
      resourceType: "USER",
      resourceId: validId,
      metadata: parsed,
    });

    return NextResponse.json({ data: target.toJSON() });
  } catch (error) {
    return handleApiError(error);
  }
}
