import { notFound } from "next/navigation";
import { NewsEditorForm } from "@/components/admin/editor/NewsEditorForm";
import { loadEditorOptions } from "@/lib/admin/options";
import { getAuthenticatedUser } from "@/lib/auth/session";
import { connectToDatabase } from "@/lib/db/mongoose";
import { canEditNews } from "@/lib/permissions/rbac";
import { objectIdSchema } from "@/lib/validation/schemas";
import { NewsModel } from "@/models/News";

export const dynamic = "force-dynamic";

export default async function AdminEditNewsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getAuthenticatedUser();
  if (!user) return null;

  const { id } = await params;
  if (!objectIdSchema.safeParse(id).success) {
    notFound();
  }

  const { configured, categories, authors } = await loadEditorOptions();
  if (!configured) {
    return (
      <div className="border border-brand/40 bg-bg p-6 text-sm text-ink-secondary">
        Database is not configured (`MONGODB_URI` missing).
      </div>
    );
  }

  await connectToDatabase();
  const article = await NewsModel.findById(id).lean();
  if (!article) {
    notFound();
  }

  const allowed = canEditNews(user, {
    createdBy: String(article.createdBy),
    status: article.status,
  });

  if (!allowed) {
    return (
      <div className="border border-brand/40 bg-bg p-6">
        <h1 className="font-serif text-xl font-bold text-brand">
          Access Denied
        </h1>
        <p className="mt-2 text-sm text-ink-secondary">
          You do not have permission to edit this article in its current state ({article.status}).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Edit Article
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Update bilingual copy, metadata, or submit for editorial review.
        </p>
      </header>

      <NewsEditorForm
        categories={categories}
        authors={authors}
        initialData={{
          id: String(article._id),
          status: article.status,
          rejectionReason: article.rejectionReason,
          title: article.title ?? {},
          slug: article.slug ?? {},
          excerpt: article.excerpt ?? {},
          content: article.content ?? {},
          featuredImage: article.featuredImage,
          imageCaption: article.imageCaption ?? {},
          category: String(article.category),
          author: String(article.author),
          tags: article.tags ?? [],
          translationKey: article.translationKey,
          isFeatured: Boolean(article.isFeatured),
          isBreaking: Boolean(article.isBreaking),
          seo: article.seo,
        }}
      />
    </div>
  );
}
