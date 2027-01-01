import { connectToDatabase } from "@/lib/db/mongoose";
import { AuthorModel } from "@/models/Author";
import { CategoryModel } from "@/models/Category";
import { NewsModel } from "@/models/News";
import type {
  AuthorProfile,
  CategoryInfo,
  CategorySlug,
  Locale,
  NewsArticle,
} from "@/types/news";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function estimateReadTime(text: string, locale: Locale): string {
  const words = stripHtml(text).split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return locale === "bn" ? `${mins} মিনিট পাঠ` : `${mins} min read`;
}

function formatPublishedLabel(dateValue: Date | string | undefined, locale: Locale): string {
  if (!dateValue) return locale === "bn" ? "সদ্য প্রকাশিত" : "Just now";
  const date = new Date(dateValue);
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

interface PopulatedCategory {
  _id: unknown;
  name?: { bn?: string; en?: string };
  slug?: { bn?: string; en?: string };
  description?: { bn?: string; en?: string };
}

interface PopulatedAuthor {
  _id: unknown;
  name?: { bn?: string; en?: string };
  slug?: { bn?: string; en?: string };
  designation?: { bn?: string; en?: string };
  biography?: { bn?: string; en?: string };
  initials?: string;
  social?: { x?: string; email?: string };
  isDemo?: boolean;
}

interface RawPublishedDoc {
  _id: unknown;
  translationKey: string;
  title?: { bn?: string; en?: string };
  slug?: { bn?: string; en?: string };
  excerpt?: { bn?: string; en?: string };
  content?: { bn?: string; en?: string };
  featuredImage: string;
  imageCaption?: { bn?: string; en?: string };
  category?: PopulatedCategory | null;
  author?: PopulatedAuthor | null;
  tags?: string[];
  isFeatured?: boolean;
  isBreaking?: boolean;
  publishedAt?: Date | string;
  updatedAt?: Date | string;
}

function mapDocToNewsArticle(doc: RawPublishedDoc, locale: Locale): NewsArticle {
  const title = doc.title?.[locale] || doc.title?.en || doc.title?.bn || "";
  const slug = doc.slug?.[locale] || doc.slug?.en || doc.slug?.bn || String(doc._id);
  const excerpt = doc.excerpt?.[locale] || doc.excerpt?.en || doc.excerpt?.bn || "";
  const rawBody = doc.content?.[locale] || doc.content?.en || doc.content?.bn || "";
  const isHtml = /<[a-z][\s\S]*>/i.test(rawBody);
  const plainParagraphs = isHtml
    ? [stripHtml(rawBody)]
    : rawBody.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  const catSlugRaw = doc.category?.slug?.en || doc.category?.slug?.bn || "national";
  const catLabel =
    doc.category?.name?.[locale] ||
    doc.category?.name?.en ||
    doc.category?.name?.bn ||
    undefined;
  const authorSlugRaw = doc.author?.slug?.en || doc.author?.slug?.bn || "staff";
  const publishedDate = doc.publishedAt ? new Date(doc.publishedAt) : new Date();

  return {
    id: String(doc._id),
    translationKey: doc.translationKey,
    slug,
    category: catSlugRaw as CategorySlug,
    ...(catLabel ? { categoryLabel: catLabel } : {}),
    title,
    excerpt,
    content: plainParagraphs,
    ...(isHtml ? { contentHtml: rawBody } : {}),
    tags: doc.tags ?? [],
    authorSlug: authorSlugRaw,
    author:
      doc.author?.name?.[locale] ||
      doc.author?.name?.en ||
      doc.author?.name?.bn ||
      "Newsora Desk",
    authorRole:
      doc.author?.designation?.[locale] ||
      doc.author?.designation?.en ||
      doc.author?.designation?.bn ||
      "",
    publishedAt: formatPublishedLabel(publishedDate, locale),
    publishedIso: publishedDate.toISOString(),
    updatedAt: doc.updatedAt ? formatPublishedLabel(doc.updatedAt, locale) : undefined,
    readTime: estimateReadTime(rawBody, locale),
    image: doc.featuredImage,
    imageAlt: title,
    imageCaption:
      doc.imageCaption?.[locale] ||
      doc.imageCaption?.en ||
      doc.imageCaption?.bn ||
      title,
    featured: Boolean(doc.isFeatured),
    breaking: Boolean(doc.isBreaking),
  };
}

function buildPublicFilter(locale: Locale, includeDemo = false): Record<string, unknown> {
  return {
    status: "PUBLISHED",
    availableLocales: locale,
    [`title.${locale}`]: { $exists: true, $ne: "" },
    [`slug.${locale}`]: { $exists: true, $ne: "" },
    ...(includeDemo ? {} : { isDemo: { $ne: true } }),
  };
}

export async function findPublicArticles(
  locale: Locale,
  options?: { limit?: number; skip?: number; includeDemo?: boolean },
): Promise<NewsArticle[]> {
  await connectToDatabase();
  const limit = Math.min(30, Math.max(1, options?.limit ?? 12));
  const skip = Math.max(0, options?.skip ?? 0);

  const docs = await NewsModel.find(buildPublicFilter(locale, options?.includeDemo))
    .select(
      "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
    )
    .populate("category", "name slug")
    .populate("author", "name slug designation initials")
    .sort({ publishedAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean<RawPublishedDoc[]>();

  return docs.map((doc) => mapDocToNewsArticle(doc, locale));
}

export async function findPublicFeaturedArticles(
  locale: Locale,
  includeDemo = false,
): Promise<{ lead?: NewsArticle; supporting: NewsArticle[] }> {
  await connectToDatabase();

  const docs = await NewsModel.find({
    ...buildPublicFilter(locale, includeDemo),
    isFeatured: true,
  })
    .select(
      "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
    )
    .populate("category", "name slug")
    .populate("author", "name slug designation initials")
    .sort({ publishedAt: -1, _id: -1 })
    .limit(5)
    .lean<RawPublishedDoc[]>();

  if (docs.length === 0) {
    const fallbackLatest = await findPublicArticles(locale, {
      limit: 5,
      includeDemo,
    });
    const [lead, ...supporting] = fallbackLatest;
    return { lead, supporting };
  }

  const mapped = docs.map((doc) => mapDocToNewsArticle(doc, locale));
  const [lead, ...supporting] = mapped;
  return { lead, supporting };
}

export async function findPublicBreakingArticles(
  locale: Locale,
  includeDemo = false,
): Promise<NewsArticle[]> {
  await connectToDatabase();

  const docs = await NewsModel.find({
    ...buildPublicFilter(locale, includeDemo),
    isBreaking: true,
  })
    .select(
      "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
    )
    .populate("category", "name slug")
    .populate("author", "name slug designation initials")
    .sort({ publishedAt: -1, _id: -1 })
    .limit(5)
    .lean<RawPublishedDoc[]>();

  return docs.map((doc) => mapDocToNewsArticle(doc, locale));
}

export async function findPublicArticleBySlug(
  locale: Locale,
  slug: string,
  includeDemo = false,
): Promise<NewsArticle | undefined> {
  await connectToDatabase();

  const doc = await NewsModel.findOne({
    ...buildPublicFilter(locale, includeDemo),
    [`slug.${locale}`]: slug.toLowerCase(),
  })
    .select(
      "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
    )
    .populate("category", "name slug")
    .populate("author", "name slug designation initials")
    .lean<RawPublishedDoc | null>();

  return doc ? mapDocToNewsArticle(doc, locale) : undefined;
}

export async function findPublicTranslatedArticle(
  locale: Locale,
  slug: string,
  targetLocale: Locale,
  includeDemo = false,
): Promise<NewsArticle | undefined> {
  await connectToDatabase();

  const current = await NewsModel.findOne({
    ...buildPublicFilter(locale, includeDemo),
    [`slug.${locale}`]: slug.toLowerCase(),
  })
    .select("translationKey")
    .lean<{ translationKey: string } | null>();

  if (!current) return undefined;

  const translated = await NewsModel.findOne({
    ...buildPublicFilter(targetLocale, includeDemo),
    translationKey: current.translationKey,
  })
    .select(
      "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
    )
    .populate("category", "name slug")
    .populate("author", "name slug designation initials")
    .lean<RawPublishedDoc | null>();

  return translated ? mapDocToNewsArticle(translated, targetLocale) : undefined;
}

export interface PublicActiveCategory {
  id: string;
  name: { bn?: string; en?: string };
  slug: { bn?: string; en?: string };
  sortOrder: number;
}

export async function findPublicActiveCategories(): Promise<PublicActiveCategory[]> {
  await connectToDatabase();
  const docs = await CategoryModel.find({ status: "ACTIVE" })
    .select("name slug sortOrder")
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean<
      Array<{
        _id: unknown;
        name?: { bn?: string; en?: string };
        slug?: { bn?: string; en?: string };
        sortOrder?: number;
      }>
    >();

  return docs.map((doc) => ({
    id: String(doc._id),
    name: {
      bn: doc.name?.bn,
      en: doc.name?.en,
    },
    slug: {
      bn: doc.slug?.bn,
      en: doc.slug?.en,
    },
    sortOrder: doc.sortOrder ?? 0,
  }));
}

export async function findPublicCategoryWithArticles(
  locale: Locale,
  categorySlug: string,
  includeDemo = false,
): Promise<{
  category?: CategoryInfo;
  articles: NewsArticle[];
  total: number;
}> {
  await connectToDatabase();
  const normalizedSlug = categorySlug.toLowerCase();

  const catDoc = await CategoryModel.findOne({
    status: "ACTIVE",
    $or: [{ "slug.en": normalizedSlug }, { "slug.bn": normalizedSlug }],
  }).lean<PopulatedCategory | null>();

  if (!catDoc) {
    return { articles: [], total: 0 };
  }

  const filter: Record<string, unknown> = {
    ...buildPublicFilter(locale, includeDemo),
    category: catDoc._id,
  };

  const [docs, total, relatedDocs] = await Promise.all([
    NewsModel.find(filter)
      .select(
        "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
      )
      .populate("category", "name slug")
      .populate("author", "name slug designation initials")
      .sort({ publishedAt: -1, _id: -1 })
      .limit(24)
      .lean<RawPublishedDoc[]>(),
    NewsModel.countDocuments(filter),
    CategoryModel.find({ status: "ACTIVE", _id: { $ne: String(catDoc._id) } })
      .select("name slug sortOrder")
      .sort({ sortOrder: 1, createdAt: 1 })
      .limit(4)
      .lean<
        Array<{
          _id: unknown;
          name?: { bn?: string; en?: string };
          slug?: { bn?: string; en?: string };
        }>
      >(),
  ]);

  const bnSlug = catDoc.slug?.bn || catDoc.slug?.en || normalizedSlug;
  const enSlug = catDoc.slug?.en || catDoc.slug?.bn || normalizedSlug;
  const relatedLinks = relatedDocs
    .map((rel) => {
      const relSlug = locale === "bn" ? rel.slug?.bn || rel.slug?.en : rel.slug?.en || rel.slug?.bn;
      const relLabel = locale === "bn" ? rel.name?.bn || rel.name?.en : rel.name?.en || rel.name?.bn;
      if (!relSlug || !relLabel) return null;
      return {
        key: rel.slug?.en || rel.slug?.bn || String(rel._id),
        label: relLabel,
        href: `/${locale}/category/${relSlug}`,
      };
    })
    .filter((item): item is { key: string; label: string; href: string } => Boolean(item));

  return {
    category: {
      slug: (locale === "bn" ? bnSlug : enSlug) as CategorySlug,
      localizedSlugs: {
        bn: bnSlug,
        en: enSlug,
      },
      title: {
        en: catDoc.name?.en || "",
        bn: catDoc.name?.bn || "",
      },
      description: {
        en: catDoc.description?.en || "",
        bn: catDoc.description?.bn || "",
      },
      related: [],
      relatedLinks,
    },
    articles: docs.map((d) => mapDocToNewsArticle(d, locale)),
    total,
  };
}

export async function findPublicAuthorWithArticles(
  locale: Locale,
  authorSlug: string,
  includeDemo = false,
): Promise<{
  author?: AuthorProfile;
  articles: NewsArticle[];
  total: number;
}> {
  await connectToDatabase();
  const normalizedSlug = authorSlug.toLowerCase();

  const authorDoc = await AuthorModel.findOne({
    $or: [{ "slug.en": normalizedSlug }, { "slug.bn": normalizedSlug }],
  })
    .select("name slug biography designation initials social isDemo")
    .lean<PopulatedAuthor | null>();

  if (!authorDoc) {
    return { articles: [], total: 0 };
  }

  const filter: Record<string, unknown> = {
    ...buildPublicFilter(locale, includeDemo),
    author: authorDoc._id,
  };

  const [docs, total] = await Promise.all([
    NewsModel.find(filter)
      .select(
        "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
      )
      .populate("category", "name slug")
      .populate("author", "name slug designation initials")
      .sort({ publishedAt: -1, _id: -1 })
      .limit(24)
      .lean<RawPublishedDoc[]>(),
    NewsModel.countDocuments(filter),
  ]);

  return {
    author: {
      slug: authorDoc.slug?.en || authorDoc.slug?.bn || normalizedSlug,
      name: {
        en: authorDoc.name?.en || "",
        bn: authorDoc.name?.bn || "",
      },
      role: {
        en: authorDoc.designation?.en || "",
        bn: authorDoc.designation?.bn || "",
      },
      bio: {
        en: authorDoc.biography?.en || "",
        bn: authorDoc.biography?.bn || "",
      },
      initials: authorDoc.initials || "NR",
      social: authorDoc.social,
      isDemo: true,
    },
    articles: docs.map((d) => mapDocToNewsArticle(d, locale)),
    total,
  };
}

export async function searchPublicArticles(
  locale: Locale,
  rawQuery: string,
  page = 1,
  limit = 10,
  includeDemo = false,
): Promise<{
  articles: NewsArticle[];
  total: number;
  totalPages: number;
}> {
  const query = rawQuery.trim().slice(0, 120);
  if (!query) {
    return { articles: [], total: 0, totalPages: 1 };
  }

  await connectToDatabase();
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(24, Math.max(1, limit));
  const regex = new RegExp(escapeRegex(query), "i");

  const matchingAuthors = await AuthorModel.find({
    $or: [{ "name.bn": regex }, { "name.en": regex }],
  })
    .select("_id")
    .limit(20)
    .lean();

  const filter: Record<string, unknown> = {
    ...buildPublicFilter(locale, includeDemo),
    $or: [
      { [`title.${locale}`]: regex },
      { [`excerpt.${locale}`]: regex },
      { [`content.${locale}`]: regex },
      { tags: regex },
      ...(matchingAuthors.length > 0
        ? [{ author: { $in: matchingAuthors.map((a) => a._id) } }]
        : []),
    ],
  };

  const [docs, total] = await Promise.all([
    NewsModel.find(filter)
      .select(
        "translationKey title slug excerpt content featuredImage imageCaption category author tags isFeatured isBreaking publishedAt updatedAt",
      )
      .populate("category", "name slug")
      .populate("author", "name slug designation initials")
      .sort({ publishedAt: -1, _id: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean<RawPublishedDoc[]>(),
    NewsModel.countDocuments(filter),
  ]);

  return {
    articles: docs.map((d) => mapDocToNewsArticle(d, locale)),
    total,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function findAllPublishedSitemapEntries(includeDemo = false) {
  await connectToDatabase();

  const docs = await NewsModel.find({
    status: "PUBLISHED",
    ...(includeDemo ? {} : { isDemo: { $ne: true } }),
  })
    .select("slug availableLocales updatedAt publishedAt")
    .sort({ publishedAt: -1 })
    .limit(500)
    .lean<
      Array<{
        slug?: { bn?: string; en?: string };
        availableLocales?: ("bn" | "en")[];
        updatedAt?: Date;
        publishedAt?: Date;
      }>
    >();

  const entries: Array<{ locale: Locale; slug: string; lastModified: Date }> = [];
  for (const doc of docs) {
    const lastModified = doc.updatedAt || doc.publishedAt || new Date();
    for (const loc of doc.availableLocales ?? []) {
      const slug = doc.slug?.[loc];
      if (slug) {
        entries.push({ locale: loc, slug, lastModified });
      }
    }
  }

  return entries;
}
