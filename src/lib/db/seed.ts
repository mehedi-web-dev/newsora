import { authors as demoAuthors } from "@/data/authors";
import { categories as demoCategories } from "@/data/categories";
import { getArticlesByLocale } from "@/data/news";
import { loadLocalEnv } from "@/lib/db/load-env";
import { connectToDatabase, disconnectFromDatabase } from "@/lib/db/mongoose";
import { categoryOrder } from "@/lib/i18n/config";
import { AuthorModel } from "@/models/Author";
import { CategoryModel } from "@/models/Category";
import { NewsModel } from "@/models/News";
import { UserModel } from "@/models/User";

/**
 * Idempotent migration/seed helper.
 * Preserves existing bilingual demonstration content and relationships in MongoDB
 * without creating fake published news outside the clearly marked `isDemo: true` flag.
 */
export async function seedDemonstrationContent() {
  await connectToDatabase();

  const systemOwner = await UserModel.findOne({
    role: { $in: ["SUPER_ADMIN", "ADMIN"] },
  });

  if (!systemOwner) {
    throw new Error(
      "Cannot seed articles without an existing ADMIN or SUPER_ADMIN user. Run npm run admin:create first.",
    );
  }

  // 1. Upsert categories idempotently
  const categoryIdMap = new Map<string, string>();
  for (let i = 0; i < categoryOrder.length; i++) {
    const slug = categoryOrder[i];
    const info = demoCategories[slug];

    const doc = await CategoryModel.findOneAndUpdate(
      { "slug.en": slug },
      {
        $setOnInsert: {
          name: info.title,
          slug: { en: slug, bn: slug },
          description: info.description,
          status: "ACTIVE",
          sortOrder: i,
        },
      },
      { upsert: true, new: true },
    );
    categoryIdMap.set(slug, String(doc._id));
  }

  // 2. Upsert demonstration authors idempotently
  const authorIdMap = new Map<string, string>();
  for (const author of demoAuthors) {
    const doc = await AuthorModel.findOneAndUpdate(
      { "slug.en": author.slug },
      {
        $setOnInsert: {
          name: author.name,
          slug: { en: author.slug, bn: author.slug },
          biography: author.bio,
          designation: author.role,
          initials: author.initials,
          social: author.social,
          isDemo: true,
        },
      },
      { upsert: true, new: true },
    );
    authorIdMap.set(author.slug, String(doc._id));
  }

  // 3. Upsert bilingual demonstration articles by translationKey (idempotent)
  const enList = getArticlesByLocale("en");
  const bnList = getArticlesByLocale("bn");
  const allTranslationKeys = Array.from(
    new Set([...enList.map((a) => a.translationKey), ...bnList.map((a) => a.translationKey)]),
  );

  let upsertedCount = 0;
  for (const key of allTranslationKeys) {
    const en = enList.find((a) => a.translationKey === key);
    const bn = bnList.find((a) => a.translationKey === key);
    const primary = en ?? bn;
    if (!primary) continue;

    const categoryId = categoryIdMap.get(primary.category);
    const authorId = authorIdMap.get(primary.authorSlug);
    if (!categoryId || !authorId) continue;

    const availableLocales: ("bn" | "en")[] = [];
    if (bn) availableLocales.push("bn");
    if (en) availableLocales.push("en");

    await NewsModel.findOneAndUpdate(
      { translationKey: key },
      {
        $setOnInsert: {
          translationKey: key,
          title: {
            ...(bn ? { bn: bn.title } : {}),
            ...(en ? { en: en.title } : {}),
          },
          slug: {
            ...(bn ? { bn: bn.slug } : {}),
            ...(en ? { en: en.slug } : {}),
          },
          excerpt: {
            ...(bn ? { bn: bn.excerpt } : {}),
            ...(en ? { en: en.excerpt } : {}),
          },
          content: {
            ...(bn ? { bn: bn.content.join("\n\n") } : {}),
            ...(en ? { en: en.content.join("\n\n") } : {}),
          },
          featuredImage: primary.image,
          imageCaption: {
            ...(bn ? { bn: bn.imageCaption } : {}),
            ...(en ? { en: en.imageCaption } : {}),
          },
          category: categoryId,
          author: authorId,
          createdBy: systemOwner._id,
          tags: Array.from(new Set([...(en?.tags ?? []), ...(bn?.tags ?? [])])),
          availableLocales,
          status: "DRAFT",
          reviewStatus: "NOT_SUBMITTED",
          isFeatured: Boolean(primary.featured),
          isBreaking: Boolean(primary.breaking),
          isDemo: true,
        },
      },
      { upsert: true, new: true },
    );
    upsertedCount += 1;
  }

  return {
    categories: categoryIdMap.size,
    authors: authorIdMap.size,
    articlesProcessed: upsertedCount,
  };
}

if (require.main === module) {
  loadLocalEnv();
  seedDemonstrationContent()
    .then((result) => {
      console.log("[Newsora Seed]", result);
    })
    .catch((err) => {
      console.error("[Newsora Seed Failed]", err.message);
      process.exitCode = 1;
    })
    .finally(() => disconnectFromDatabase());
}
