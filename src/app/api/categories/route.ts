import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/session";
import { revalidatePublicContent } from "@/lib/cache/revalidate";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canManageCategories } from "@/lib/permissions/rbac";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { AppError, handleApiError } from "@/lib/security/errors";
import { createCategorySchema } from "@/lib/validation/schemas";
import { CategoryModel } from "@/models/Category";
import { recordAuditLog } from "@/services/audit.service";

export async function GET() {
  try {
    await connectToDatabase();
    const categories = await CategoryModel.find({ status: "ACTIVE" })
      .sort({ sortOrder: 1, createdAt: 1 })
      .lean();
    return NextResponse.json({ data: categories });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    if (!canManageCategories(user.role)) {
      throw new AppError(403, "FORBIDDEN", "Insufficient permissions to create categories.");
    }

    const body = await request.json();
    const parsed = createCategorySchema.parse(body);

    await connectToDatabase();
    const created = await CategoryModel.create(parsed);

    await recordAuditLog({
      actorId: user.id,
      actorRole: user.role,
      action: "CATEGORY_CREATE",
      resourceType: "CATEGORY",
      resourceId: String(created._id),
    });

    revalidatePublicContent({
      categorySlugs: created.slug,
    });

    return NextResponse.json({ data: created.toJSON() }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
