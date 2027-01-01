import { revalidatePath } from "next/cache";

export function revalidatePublicContent(params?: {
  slugs?: { bn?: string; en?: string };
  categorySlugs?: { bn?: string; en?: string };
  authorSlugs?: { bn?: string; en?: string };
}) {
  try {
    revalidatePath("/bn");
    revalidatePath("/en");
    revalidatePath("/bn", "layout");
    revalidatePath("/en", "layout");
    revalidatePath("/sitemap.xml");

    if (params?.slugs?.bn) revalidatePath(`/bn/news/${params.slugs.bn}`);
    if (params?.slugs?.en) revalidatePath(`/en/news/${params.slugs.en}`);

    if (params?.categorySlugs?.bn) {
      revalidatePath(`/bn/category/${params.categorySlugs.bn}`);
    }
    if (params?.categorySlugs?.en) {
      revalidatePath(`/en/category/${params.categorySlugs.en}`);
    }

    if (params?.authorSlugs?.bn) {
      revalidatePath(`/bn/author/${params.authorSlugs.bn}`);
    }
    if (params?.authorSlugs?.en) {
      revalidatePath(`/en/author/${params.authorSlugs.en}`);
    }
  } catch {
    // Safe no-op when executed outside a Next.js request lifecycle (e.g. CLI/Vitest)
  }
}
