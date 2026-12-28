import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/security/errors";
import {
  publishDueScheduledArticles,
  verifyCronAuthorization,
} from "@/services/scheduler.service";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    verifyCronAuthorization(request.headers.get("authorization"));
    const result = await publishDueScheduledArticles();
    return NextResponse.json({ data: result });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    verifyCronAuthorization(request.headers.get("authorization"));
    const result = await publishDueScheduledArticles();
    return NextResponse.json({ data: result });
  } catch (error) {
    return handleApiError(error);
  }
}
