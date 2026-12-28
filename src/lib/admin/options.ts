import { getServerEnv } from "@/lib/db/env";
import { connectToDatabase } from "@/lib/db/mongoose";
import { AuthorModel } from "@/models/Author";
import { CategoryModel } from "@/models/Category";
import type { EditorOptionItem } from "@/components/admin/editor/NewsEditorForm";

export async function loadEditorOptions(): Promise<{
  configured: boolean;
  categories: EditorOptionItem[];
  authors: EditorOptionItem[];
}> {
  const { MONGODB_URI } = getServerEnv();
  if (!MONGODB_URI) {
    return { configured: false, categories: [], authors: [] };
  }

  try {
    await connectToDatabase();
    const [catDocs, authorDocs] = await Promise.all([
      CategoryModel.find({ status: "ACTIVE" }).sort({ sortOrder: 1 }).lean(),
      AuthorModel.find().sort({ createdAt: 1 }).lean(),
    ]);

    return {
      configured: true,
      categories: catDocs.map((c) => ({
        id: String(c._id),
        label: c.name?.en || c.name?.bn || String(c._id),
      })),
      authors: authorDocs.map((a) => ({
        id: String(a._id),
        label: a.name?.en || a.name?.bn || String(a._id),
      })),
    };
  } catch {
    return { configured: false, categories: [], authors: [] };
  }
}
