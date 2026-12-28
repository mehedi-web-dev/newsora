import { NextResponse } from "next/server";
import { getAuthenticatedUser, requireAuthenticatedUser } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { handleApiError } from "@/lib/security/errors";
import { objectIdSchema, updateNewsSchema } from "@/lib/validation/schemas";
import {
  deleteNewsArticle,
  getNewsArticleById,
  updateNewsArticle,
} from "@/services/news.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const user = await getAuthenticatedUser();
    const article = await getNewsArticleById(validId, user);
    return NextResponse.json({ data: article });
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
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);
    const body = await request.json();
    const parsed = updateNewsSchema.parse(body);

    const updated = await updateNewsArticle(validId, parsed, user);
    return NextResponse.json({ data: updated });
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
    const { id } = await context.params;
    const validId = objectIdSchema.parse(id);

    const result = await deleteNewsArticle(validId, user);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
