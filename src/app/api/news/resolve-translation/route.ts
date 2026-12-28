import { NextResponse } from "next/server";
import { z } from "zod";
import { newsProvider } from "@/lib/data-access/news-provider";
import { handleApiError } from "@/lib/security/errors";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  locale: z.enum(["bn", "en"]),
  target: z.enum(["bn", "en"]),
  slug: z.string().trim().min(1),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { locale, target, slug } = querySchema.parse(
      Object.fromEntries(searchParams.entries()),
    );

    const translated = await newsProvider.getTranslated(locale, slug, target);
    if (!translated) {
      return NextResponse.json({ href: `/${target}` });
    }

    return NextResponse.json({ href: `/${target}/news/${translated.slug}` });
  } catch (error) {
    return handleApiError(error);
  }
}
