"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AdminButton,
  AdminInput,
  AdminSelect,
  AdminTextarea,
  StatusBadge,
} from "@/components/admin/ui/AdminPrimitives";
import { useToast } from "@/components/admin/ui/ToastProvider";
import { MediaPickerModal } from "./MediaPickerModal";
import {
  RevisionHistoryPanel,
  type RestoredArticlePayload,
} from "./RevisionHistoryPanel";
import { TipTapEditor } from "./TipTapEditor";

export interface EditorOptionItem {
  id: string;
  label: string;
}

export interface NewsEditorInitialData {
  id?: string;
  status?: string;
  rejectionReason?: string;
  title: { bn?: string; en?: string };
  slug: { bn?: string; en?: string };
  excerpt: { bn?: string; en?: string };
  content: { bn?: string; en?: string };
  featuredImage: string;
  imageCaption: { bn?: string; en?: string };
  category: string;
  author: string;
  tags: string[];
  translationKey: string;
  isFeatured: boolean;
  isBreaking: boolean;
  seo?: {
    metaTitle?: { bn?: string; en?: string };
    metaDescription?: { bn?: string; en?: string };
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function NewsEditorForm({
  categories,
  authors,
  initialData,
}: {
  categories: EditorOptionItem[];
  authors: EditorOptionItem[];
  initialData?: NewsEditorInitialData;
}) {
  const router = useRouter();
  const { pushToast } = useToast();

  const [activeLocale, setActiveLocale] = useState<"en" | "bn">("en");
  const [titleEn, setTitleEn] = useState(initialData?.title.en ?? "");
  const [titleBn, setTitleBn] = useState(initialData?.title.bn ?? "");
  const [slugEn, setSlugEn] = useState(initialData?.slug.en ?? "");
  const [slugBn, setSlugBn] = useState(initialData?.slug.bn ?? "");
  const [excerptEn, setExcerptEn] = useState(initialData?.excerpt.en ?? "");
  const [excerptBn, setExcerptBn] = useState(initialData?.excerpt.bn ?? "");
  const [contentEn, setContentEn] = useState(initialData?.content.en ?? "");
  const [contentBn, setContentBn] = useState(initialData?.content.bn ?? "");
  const [featuredImage, setFeaturedImage] = useState(
    initialData?.featuredImage ?? "/images/news/lead-infrastructure.svg",
  );
  const [captionEn, setCaptionEn] = useState(initialData?.imageCaption.en ?? "");
  const [captionBn, setCaptionBn] = useState(initialData?.imageCaption.bn ?? "");
  const [category, setCategory] = useState(
    initialData?.category ?? categories[0]?.id ?? "",
  );
  const [author, setAuthor] = useState(
    initialData?.author ?? authors[0]?.id ?? "",
  );
  const [tagsText, setTagsText] = useState((initialData?.tags ?? []).join(", "));
  const [translationKey, setTranslationKey] = useState(
    initialData?.translationKey ?? "",
  );
  const [isFeatured, setIsFeatured] = useState(initialData?.isFeatured ?? false);
  const [isBreaking, setIsBreaking] = useState(initialData?.isBreaking ?? false);
  const [seoTitleEn, setSeoTitleEn] = useState(
    initialData?.seo?.metaTitle?.en ?? "",
  );
  const [seoTitleBn, setSeoTitleBn] = useState(
    initialData?.seo?.metaTitle?.bn ?? "",
  );
  const [seoDescEn, setSeoDescEn] = useState(
    initialData?.seo?.metaDescription?.en ?? "",
  );
  const [seoDescBn, setSeoDescBn] = useState(
    initialData?.seo?.metaDescription?.bn ?? "",
  );

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [revisionReason, setRevisionReason] = useState("");
  const [revisionRefreshKey, setRevisionRefreshKey] = useState(0);

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (!dirty) return;
      e.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  function buildPayload() {
    const tags = tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload: Record<string, unknown> = {
      title: {
        ...(titleBn.trim() ? { bn: titleBn.trim() } : {}),
        ...(titleEn.trim() ? { en: titleEn.trim() } : {}),
      },
      slug: {
        ...(slugBn.trim() ? { bn: slugBn.trim() } : {}),
        ...(slugEn.trim() ? { en: slugEn.trim() } : {}),
      },
      excerpt: {
        ...(excerptBn.trim() ? { bn: excerptBn.trim() } : {}),
        ...(excerptEn.trim() ? { en: excerptEn.trim() } : {}),
      },
      content: {
        ...(contentBn.trim() ? { bn: contentBn.trim() } : {}),
        ...(contentEn.trim() ? { en: contentEn.trim() } : {}),
      },
      featuredImage: featuredImage.trim(),
      imageCaption: {
        ...(captionBn.trim() ? { bn: captionBn.trim() } : {}),
        ...(captionEn.trim() ? { en: captionEn.trim() } : {}),
      },
      category,
      author,
      tags,
      translationKey:
        translationKey.trim() || slugEn.trim() || slugBn.trim() || `story-${Date.now()}`,
      isFeatured,
      isBreaking,
      seo: {
        metaTitle: {
          ...(seoTitleBn.trim() ? { bn: seoTitleBn.trim() } : {}),
          ...(seoTitleEn.trim() ? { en: seoTitleEn.trim() } : {}),
        },
        metaDescription: {
          ...(seoDescBn.trim() ? { bn: seoDescBn.trim() } : {}),
          ...(seoDescEn.trim() ? { en: seoDescEn.trim() } : {}),
        },
      },
      ...(initialData?.id && revisionReason.trim()
        ? { revisionReason: revisionReason.trim() }
        : {}),
    };

    return payload;
  }

  async function saveArticle(): Promise<string | null> {
    if (!titleEn.trim() && !titleBn.trim()) {
      pushToast("error", "Provide at least an English or Bengali headline.");
      return null;
    }
    if (!slugEn.trim() && !slugBn.trim()) {
      pushToast("error", "Provide at least one localized slug.");
      return null;
    }
    if (!category || !author) {
      pushToast("error", "Category and Author are required.");
      return null;
    }

    setSaving(true);
    try {
      const endpoint = initialData?.id
        ? `/api/news/${initialData.id}`
        : "/api/news";
      const method = initialData?.id ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });

      const data = await res.json();
      if (!res.ok) {
        pushToast("error", data?.error?.message || "Unable to save article.");
        return null;
      }

      setDirty(false);
      setRevisionReason("");
      setRevisionRefreshKey((k) => k + 1);
      pushToast("success", "Draft saved.");
      return String(data.data?.id ?? data.data?._id ?? initialData?.id);
    } catch {
      pushToast("error", "Network error while saving article.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault();
    const savedId = await saveArticle();
    if (savedId && !initialData?.id) {
      router.push(`/admin/news/${savedId}/edit`);
      router.refresh();
    }
  }

  async function handleSubmitForReview() {
    setSubmitting(true);
    try {
      const savedId = await saveArticle();
      if (!savedId) return;

      const res = await fetch(`/api/news/${savedId}/submit`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        pushToast("error", data?.error?.message || "Unable to submit for review.");
        return;
      }

      pushToast("success", "Article submitted for editorial review.");
      router.push("/admin/news");
      router.refresh();
    } catch {
      pushToast("error", "Network error while submitting article.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSaveDraft} className="space-y-6">
      {initialData?.status === "REJECTED" && initialData.rejectionReason && (
        <div
          role="alert"
          className="border border-brand/40 border-l-4 border-l-brand bg-red-50 p-4 text-xs text-ink"
        >
          <p className="font-bold text-brand uppercase">
            Returned by Editor — Revision Required
          </p>
          <p className="mt-1 text-sm">{initialData.rejectionReason}</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          {initialData?.status && <StatusBadge value={initialData.status} />}
          {dirty && (
            <span className="text-xs font-semibold text-amber-800">
              Unsaved changes
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <AdminButton
            type="submit"
            variant="secondary"
            disabled={saving || submitting}
          >
            {saving ? "Saving..." : "Save Draft"}
          </AdminButton>
          <AdminButton
            type="button"
            onClick={handleSubmitForReview}
            disabled={saving || submitting}
          >
            {submitting ? "Submitting..." : "Submit for Review"}
          </AdminButton>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Bilingual Writing Column */}
        <div className="space-y-5 lg:col-span-8">
          <div className="flex border-b border-border">
            <button
              type="button"
              onClick={() => setActiveLocale("en")}
              className={`border-b-2 px-4 py-2 text-xs font-bold uppercase ${
                activeLocale === "en"
                  ? "border-brand text-brand"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              English Edition
            </button>
            <button
              type="button"
              onClick={() => setActiveLocale("bn")}
              className={`border-b-2 px-4 py-2 text-xs font-bold uppercase ${
                activeLocale === "bn"
                  ? "border-brand text-brand"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              বাংলা সংস্করণ (Bengali)
            </button>
          </div>

          {activeLocale === "en" ? (
            <div className="space-y-4 border border-border bg-bg p-5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">
                  English Headline
                </label>
                <AdminInput
                  value={titleEn}
                  onChange={(e) => {
                    const val = e.target.value;
                    setTitleEn(val);
                    if (!initialData?.id && !slugEn) {
                      const gen = slugify(val);
                      setSlugEn(gen);
                      if (!translationKey) setTranslationKey(gen);
                    }
                    setDirty(true);
                  }}
                  placeholder="Enter English headline..."
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-bold uppercase">
                    English Slug
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setSlugEn(slugify(titleEn));
                      setDirty(true);
                    }}
                    className="text-[11px] font-semibold text-brand hover:underline"
                  >
                    Generate from title
                  </button>
                </div>
                <AdminInput
                  value={slugEn}
                  onChange={(e) => {
                    setSlugEn(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="english-article-slug"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase">
                  English Excerpt / Summary
                </label>
                <AdminTextarea
                  rows={3}
                  value={excerptEn}
                  onChange={(e) => {
                    setExcerptEn(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Concise editorial summary..."
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase">
                  English Article Body
                </label>
                <TipTapEditor
                  value={contentEn}
                  onChange={(html) => {
                    setContentEn(html);
                    setDirty(true);
                  }}
                  placeholder="Write the English report..."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase">
                    SEO Title (EN)
                  </label>
                  <AdminInput
                    value={seoTitleEn}
                    onChange={(e) => {
                      setSeoTitleEn(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase">
                    SEO Description (EN)
                  </label>
                  <AdminInput
                    value={seoDescEn}
                    onChange={(e) => {
                      setSeoDescEn(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 border border-border bg-bg p-5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">
                  বাংলা শিরোনাম (Bengali Headline)
                </label>
                <AdminInput
                  value={titleBn}
                  onChange={(e) => {
                    setTitleBn(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="বাংলা শিরোনাম লিখুন..."
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase">
                  বাংলা স্লাগ (Bengali Slug — ASCII URL-safe)
                </label>
                <AdminInput
                  value={slugBn}
                  onChange={(e) => {
                    setSlugBn(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="bangla-article-slug"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase">
                  বাংলা সারসংক্ষেপ (Bengali Excerpt)
                </label>
                <AdminTextarea
                  rows={3}
                  value={excerptBn}
                  onChange={(e) => {
                    setExcerptBn(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="সংক্ষিপ্ত বিবরণ লিখুন..."
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase">
                  বাংলা মূল প্রতিবেদন (Bengali Body)
                </label>
                <TipTapEditor
                  value={contentBn}
                  onChange={(html) => {
                    setContentBn(html);
                    setDirty(true);
                  }}
                  placeholder="বাংলা প্রতিবেদন লিখুন..."
                />
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase">
                    SEO Title (BN)
                  </label>
                  <AdminInput
                    value={seoTitleBn}
                    onChange={(e) => {
                      setSeoTitleBn(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase">
                    SEO Description (BN)
                  </label>
                  <AdminInput
                    value={seoDescBn}
                    onChange={(e) => {
                      setSeoDescBn(e.target.value);
                      setDirty(true);
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Metadata Sidebar */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="space-y-4 border border-border bg-bg p-5">
            <h2 className="border-b border-border pb-2 text-xs font-bold tracking-wider uppercase">
              Publishing Metadata
            </h2>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Category
              </label>
              <AdminSelect
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setDirty(true);
                }}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </AdminSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Author
              </label>
              <AdminSelect
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  setDirty(true);
                }}
              >
                {authors.map((auth) => (
                  <option key={auth.id} value={auth.id}>
                    {auth.label}
                  </option>
                ))}
              </AdminSelect>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Translation Key
              </label>
              <AdminInput
                value={translationKey}
                onChange={(e) => {
                  setTranslationKey(e.target.value);
                  setDirty(true);
                }}
                placeholder="shared-translation-key"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Tags (comma-separated)
              </label>
              <AdminInput
                value={tagsText}
                onChange={(e) => {
                  setTagsText(e.target.value);
                  setDirty(true);
                }}
                placeholder="Rail, Infrastructure, Economy"
              />
            </div>

            <div className="space-y-2 border-t border-border pt-3 text-xs font-semibold">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => {
                    setIsFeatured(e.target.checked);
                    setDirty(true);
                  }}
                />
                <span>Featured Story</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isBreaking}
                  onChange={(e) => {
                    setIsBreaking(e.target.checked);
                    setDirty(true);
                  }}
                />
                <span>Breaking News Strip</span>
              </label>
            </div>

            {initialData?.id && (
              <div className="pt-2">
                <label className="mb-1 block text-xs font-bold uppercase">
                  Revision Note (optional)
                </label>
                <AdminInput
                  value={revisionReason}
                  onChange={(e) => setRevisionReason(e.target.value)}
                  maxLength={300}
                  placeholder="Why are you making this edit?"
                />
              </div>
            )}
          </div>

          <div className="space-y-3 border border-border bg-bg p-5">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <h2 className="text-xs font-bold tracking-wider uppercase">
                Featured Image
              </h2>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="text-[11px] font-bold text-brand uppercase hover:underline"
              >
                Choose Media
              </button>
            </div>

            <AdminInput
              value={featuredImage}
              onChange={(e) => {
                setFeaturedImage(e.target.value);
                setDirty(true);
              }}
              placeholder="/images/news/lead-infrastructure.svg"
            />

            <AdminInput
              value={captionEn}
              onChange={(e) => {
                setCaptionEn(e.target.value);
                setDirty(true);
              }}
              placeholder="Image caption (English)"
            />

            <AdminInput
              value={captionBn}
              onChange={(e) => {
                setCaptionBn(e.target.value);
                setDirty(true);
              }}
              placeholder="ছবির ক্যাপশন (বাংলা)"
            />
          </div>
        </aside>
      </div>

      <MediaPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(url, alt) => {
          setFeaturedImage(url);
          if (alt && !captionEn) setCaptionEn(alt);
          setDirty(true);
        }}
      />

      {initialData?.id && (
        <RevisionHistoryPanel
          articleId={initialData.id}
          refreshKey={revisionRefreshKey}
          onRestored={(restored: RestoredArticlePayload) => {
            setTitleEn(restored.title?.en ?? "");
            setTitleBn(restored.title?.bn ?? "");
            setSlugEn(restored.slug?.en ?? "");
            setSlugBn(restored.slug?.bn ?? "");
            setExcerptEn(restored.excerpt?.en ?? "");
            setExcerptBn(restored.excerpt?.bn ?? "");
            setContentEn(restored.content?.en ?? "");
            setContentBn(restored.content?.bn ?? "");
            if (restored.featuredImage) setFeaturedImage(restored.featuredImage);
            setCaptionEn(restored.imageCaption?.en ?? "");
            setCaptionBn(restored.imageCaption?.bn ?? "");
            if (restored.category) setCategory(String(restored.category));
            if (restored.author) setAuthor(String(restored.author));
            setTagsText((restored.tags ?? []).join(", "));
            setIsFeatured(Boolean(restored.isFeatured));
            setIsBreaking(Boolean(restored.isBreaking));
            setSeoTitleEn(restored.seo?.metaTitle?.en ?? "");
            setSeoTitleBn(restored.seo?.metaTitle?.bn ?? "");
            setSeoDescEn(restored.seo?.metaDescription?.en ?? "");
            setSeoDescBn(restored.seo?.metaDescription?.bn ?? "");
            setDirty(false);
            router.refresh();
          }}
        />
      )}
    </form>
  );
}
