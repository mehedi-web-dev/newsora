import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { revalidatePublicContent } from "@/lib/cache/revalidate";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canDeleteCategories, canManageCategories } from "@/lib/permissions/rbac";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { objectIdSchema, updateCategorySchema } from "@/lib/validation/schemas";
import { CategoryModel } from "@/models/Category";
import { NewsModel } from "@/models/News";
import { recordAuditLog } from "@/services/audit.service";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    if (!canManageCategories(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions to update categories.");
    }

    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const body = await request.json();
    const parsed = updateCategorySchema.parse(body);

    await connectToDatabase();
    const updated = await CategoryModel.findByIdAndUpdate(
      validId,
      { $set: parsed },
      { new: true, runValidators: true },
    );

    if (!updated) {
      throw new AppError(404, "NOT_FOUND", "Category not found.");
    }

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "CATEGORY_UPDATE",
      resourceType: "CATEGORY",
      resourceId: validId,
    });

    revalidatePublicContent({
      categorySlugs: updated.slug,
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
    if (!canDeleteCategories(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Only administrators may delete categories.");
    }

    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);

    await connectToDatabase();
    const referencedCount = await NewsModel.countDocuments({ category: validId });
    if (referencedCount > 0) {
      throw new AppError(
        409,
        "RESOURCE_IN_USE",
        "Cannot delete a category that is still referenced by articles. Archive it instead.",
      );
    }

    const deleted = await CategoryModel.findByIdAndDelete(validId);
    if (!deleted) {
      throw new AppError(404, "NOT_FOUND", "Category not found.");
    }

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "CATEGORY_DELETE",
      resourceType: "CATEGORY",
      resourceId: validId,
    });

    revalidatePublicContent({
      categorySlugs: deleted.slug,
    });

    return NextResponse.json({ deleted: true, id: validId });
  } catch (error) {
    return handleApiError(error);
  }
}
