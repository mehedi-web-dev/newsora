import mongoose from "mongoose";
import { describe, expect, it } from "vitest";
import {
  createNewsSchema,
  loginSchema,
  objectIdSchema,
  rejectNewsSchema,
} from "@/lib/validation/schemas";
import { CategoryModel } from "@/models/Category";
import { NewsModel } from "@/models/News";
import { UserModel } from "@/models/User";

describe("Models & Validation", () => {
  it("strips passwordHash when serializing UserModel to JSON", () => {
    const user = new UserModel({
      name: "Test Editor",
      email: "editor@newsora.example",
      passwordHash: "$2b$12$secret_hash_value",
      role: "EDITOR",
    });

    const json = user.toJSON() as unknown as Record<string, unknown>;
    expect(json.passwordHash).toBeUndefined();
    expect(json.email).toBe("editor@newsora.example");
    expect(json.id).toBeTypeOf("string");
  });

  it("defines unique sparse indexes for localized slugs and translationKey", () => {
    const newsIndexes = NewsModel.schema.indexes();
    const hasBnSlugUnique = newsIndexes.some(
      ([fields, opts]) => fields["slug.bn"] === 1 && opts.unique && opts.sparse,
    );
    const hasEnSlugUnique = newsIndexes.some(
      ([fields, opts]) => fields["slug.en"] === 1 && opts.unique && opts.sparse,
    );
    expect(hasBnSlugUnique).toBe(true);
    expect(hasEnSlugUnique).toBe(true);

    const catIndexes = CategoryModel.schema.indexes();
    expect(
      catIndexes.some(([f, o]) => f["slug.en"] === 1 && o.unique && o.sparse),
    ).toBe(true);
  });

  it("rejects invalid NewsModel enum statuses on validateSync", () => {
    const doc = new NewsModel({
      title: { en: "Valid Headline" },
      slug: { en: "valid-headline" },
      excerpt: { en: "Summary" },
      content: { en: "Body" },
      featuredImage: "/images/news/lead-infrastructure.svg",
      category: new mongoose.Types.ObjectId(),
      author: new mongoose.Types.ObjectId(),
      createdBy: new mongoose.Types.ObjectId(),
      translationKey: "valid-headline",
      status: "INVALID_STATE",
    });

    const err = doc.validateSync();
    expect(err?.errors.status).toBeDefined();
  });

  it("validates ObjectId, login, rejection, and bilingual news schemas", () => {
    const validId = new mongoose.Types.ObjectId().toString();
    expect(objectIdSchema.safeParse(validId).success).toBe(true);
    expect(objectIdSchema.safeParse("not-an-id").success).toBe(false);

    expect(
      loginSchema.safeParse({ email: "a@b.com", password: "password123" })
        .success,
    ).toBe(true);
    expect(rejectNewsSchema.safeParse({ reason: "ok" }).success).toBe(false);

    const validNews = createNewsSchema.safeParse({
      title: { en: "New Corridor", bn: "নতুন করিডোর" },
      slug: { en: "new-corridor", bn: "notun-corridor" },
      excerpt: { en: "Excerpt", bn: "সারসংক্ষেপ" },
      content: { en: "Full content", bn: "বিস্তারিত" },
      featuredImage: "/images/news/lead-infrastructure.svg",
      category: validId,
      author: validId,
      translationKey: "new-corridor",
    });
    expect(validNews.success).toBe(true);
  });
});
