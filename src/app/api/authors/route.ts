import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canManageAuthors } from "@/lib/permissions/rbac";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { createAuthorSchema } from "@/lib/validation/schemas";
import { AuthorModel } from "@/models/Author";
import { recordAuditLog } from "@/services/audit.service";

export async function GET() {
  try {
    await connectToDatabase();
    const authors = await AuthorModel.find().sort({ createdAt: 1 }).lean();
    return NextResponse.json({ data: authors });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    if (!canManageAuthors(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions to create authors.");
    }

    const body = await request.json();
    const parsed = createAuthorSchema.parse(body);

    await connectToDatabase();
    const created = await AuthorModel.create(parsed);

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "AUTHOR_CREATE",
      resourceType: "AUTHOR",
      resourceId: String(created._id),
    });

    return NextResponse.json({ data: created.toJSON() }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
