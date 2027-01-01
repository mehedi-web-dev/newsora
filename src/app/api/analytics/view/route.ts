import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { trackArticleViewSchema } from "@/lib/validation/schemas";
import { recordArticleView } from "@/services/analytics.service";

export const dynamic = "force-dynamic";

const VISITOR_COOKIE_NAME = "newsora_vid";
const VISITOR_COOKIE_MAX_AGE = 30 * 24 * 60 * 60;

export async function POST(request: Request) {
  try {
    const rawText = await request.text();
    if (!rawText.trim()) {
      return NextResponse.json({ recorded: false }, { status: 400 });
    }

    const parsed = trackArticleViewSchema.safeParse(JSON.parse(rawText));
    if (!parsed.success) {
      return NextResponse.json({ recorded: false }, { status: 400 });
    }

    const cookieStore = await cookies();
    let visitorId = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
    let shouldSetCookie = false;

    if (!visitorId || visitorId.length < 16) {
      visitorId = crypto.randomBytes(16).toString("hex");
      shouldSetCookie = true;
    }

    const result = await recordArticleView({
      articleId: parsed.data.articleId,
      locale: parsed.data.locale,
      rawVisitorId: visitorId,
      userAgent: request.headers.get("user-agent"),
      referrer: parsed.data.referrer || request.headers.get("referer"),
    });

    const response = NextResponse.json(result);
    if (shouldSetCookie) {
      response.cookies.set({
        name: VISITOR_COOKIE_NAME,
        value: visitorId,
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: VISITOR_COOKIE_MAX_AGE,
      });
    }
    return response;
  } catch {
    // View tracking failures must never break public article rendering
    return NextResponse.json({ recorded: false }, { status: 200 });
  }
}
