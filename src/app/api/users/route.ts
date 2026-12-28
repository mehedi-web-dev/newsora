import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth/password";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canAssignRole, canManageUsers } from "@/lib/permissions/rbac";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { createUserSchema } from "@/lib/validation/schemas";
import { UserModel } from "@/models/User";
import { recordAuditLog } from "@/services/audit.service";

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    if (!canManageUsers(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Only administrators may list users.");
    }

    await connectToDatabase();
    const users = await UserModel.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json({
      data: users.map((u) => ({
        id: String(u._id),
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        avatar: u.avatar,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    verifyCsrfOrigin(request);
    const actor = await requireAuthenticatedUser();
    if (!canManageUsers(actor.role)) {
      throw new AppError(403, "FORBIDDEN", "Only administrators may create users.");
    }

    const body = await request.json();
    const parsed = createUserSchema.parse(body);

    if (!canAssignRole(actor.role, parsed.role)) {
      throw new AppError(
        403,
        "ROLE_ESCALATION_FORBIDDEN",
        "You are not permitted to assign this role.",
      );
    }

    await connectToDatabase();
    const passwordHash = await hashPassword(parsed.password);

    const created = await UserModel.create({
      name: parsed.name,
      email: parsed.email.toLowerCase(),
      passwordHash,
      role: parsed.role,
      avatar: parsed.avatar,
      status: "ACTIVE",
    });

    await recordAuditLog({
      actorId: actor.id,
      actorRole: actor.role,
      action: "USER_CREATE",
      resourceType: "USER",
      resourceId: String(created._id),
      metadata: { role: created.role },
    });

    return NextResponse.json({ data: created.toJSON() }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
