import { NewsEditorForm } from "@/components/admin/editor/NewsEditorForm";
import { loadEditorOptions } from "@/lib/admin/options";

export const dynamic = "force-dynamic";

export default async function AdminCreateNewsPage() {
  const { configured, categories, authors } = await loadEditorOptions();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold text-ink">
          Write New Article
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Create a bilingual draft in English and/or Bengali and submit for editorial review.
        </p>
      </header>

      {!configured ? (
        <div className="border border-brand/40 bg-bg p-6 text-sm text-ink-secondary">
          Database is not configured (`MONGODB_URI` missing). Configure MongoDB to create articles.
        </div>
      ) : (
        <NewsEditorForm categories={categories} authors={authors} />
      )}
    </div>
  );
}
