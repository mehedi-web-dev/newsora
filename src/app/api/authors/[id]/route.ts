import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canDeleteAuthors, canManageAuthors } from "@/lib/permissions/rbac";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { objectIdSchema, updateAuthorSchema } from "@/lib/validation/schemas";
import { AuthorModel } from "@/models/Author";
import { NewsModel } from "@/models/News";
import { recordAuditLog } from "@/services/audit.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);

    await connectToDatabase();
    const author = await AuthorModel.findById(validId).lean();
    if (!author) {
      throw new AppError(404, "NOT_FOUND", "Author not found.");
    }

    return NextResponse.json({ data: author });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    if (!canManageAuthors(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions to update authors.");
    }

    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const body = await request.json();
    const parsed = updateAuthorSchema.parse(body);

    await connectToDatabase();
    const updated = await AuthorModel.findByIdAndUpdate(
      validId,
      { $set: parsed },
      { new: true, runValidators: true },
    );

    if (!updated) {
      throw new AppError(404, "NOT_FOUND", "Author not found.");
    }

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "AUTHOR_UPDATE",
      resourceType: "AUTHOR",
      resourceId: validId,
    });

    return NextResponse.json({ data: updated.toJSON() });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    if (!canDeleteAuthors(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Only administrators may delete authors.");
    }

    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);

    await connectToDatabase();
    const referencedCount = await NewsModel.countDocuments({ author: validId });
    if (referencedCount > 0) {
      throw new AppError(
        409,
        "RESOURCE_IN_USE",
        "Cannot delete an author who is still referenced by articles.",
      );
    }

    const deleted = await AuthorModel.findByIdAndDelete(validId);
    if (!deleted) {
      throw new AppError(404, "NOT_FOUND", "Author not found.");
    }

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "AUTHOR_DELETE",
      resourceType: "AUTHOR",
      resourceId: validId,
    });

    return NextResponse.json({ deleted: true, id: validId });
  } catch (error) {
    return handleApiError(error);
  }
}
