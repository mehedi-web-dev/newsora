import { NextResponse } from "next/server";
import { getAuthenticatedUser, requireAuthenticatedUser } from "@/lib/auth/session";
import { verifyCsrfOrigin } from "@/lib/security/csrf";
import { handleApiError } from "@/lib/security/errors";
import { createNewsSchema, newsQuerySchema } from "@/lib/validation/schemas";
import { createNewsArticle, listNewsArticles } from "@/services/news.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = newsQuerySchema.parse(Object.fromEntries(searchParams.entries()));
    const user = await getAuthenticatedUser();

    const result = await listNewsArticles(query, user);
    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    verifyCsrfOrigin(request);
    const user = await requireAuthenticatedUser();
    const body = await request.json();
    const parsed = createNewsSchema.parse(body);

    const created = await createNewsArticle(parsed, user);
    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
