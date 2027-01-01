import mongoose from "mongoose";
import { z } from "zod";
import { ARTICLE_STATUSES, USER_ROLES, USER_STATUSES } from "@/types/backend";

export const objectIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid resource identifier.",
  });

export const localizedStringSchema = z
  .object({
    bn: z.string().trim().min(1).optional(),
    en: z.string().trim().min(1).optional(),
  })
  .refine((val) => Boolean(val.bn || val.en), {
    message: "At least one locale (bn or en) must be provided.",
  });

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format.");

export const localizedSlugSchema = z
  .object({
    bn: slugSchema.optional(),
    en: slugSchema.optional(),
  })
  .refine((val) => Boolean(val.bn || val.en), {
    message: "At least one localized slug (bn or en) must be provided.",
  });

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(10).max(128),
  role: z.enum(USER_ROLES),
  avatar: z.string().trim().url().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  role: z.enum(USER_ROLES).optional(),
  status: z.enum(USER_STATUSES).optional(),
  avatar: z.string().trim().url().optional(),
});

export const createNewsSchema = z.object({
  title: localizedStringSchema,
  slug: localizedSlugSchema,
  excerpt: localizedStringSchema,
  content: localizedStringSchema,
  featuredImage: z.string().trim().min(1),
  imageCaption: z
    .object({
      bn: z.string().trim().optional(),
      en: z.string().trim().optional(),
    })
    .optional(),
  category: objectIdSchema,
  author: objectIdSchema,
  tags: z.array(z.string().trim().min(1)).max(15).default([]),
  translationKey: slugSchema,
  isFeatured: z.boolean().optional(),
  isBreaking: z.boolean().optional(),
  scheduledAt: z.string().datetime().optional(),
  seo: z
    .object({
      metaTitle: z
        .object({ bn: z.string().optional(), en: z.string().optional() })
        .optional(),
      metaDescription: z
        .object({ bn: z.string().optional(), en: z.string().optional() })
        .optional(),
      ogImage: z.string().optional(),
    })
    .optional(),
});

export const updateNewsSchema = createNewsSchema.partial().extend({
  revisionReason: z.string().trim().max(300).optional(),
});

export const revisionQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const restoreRevisionSchema = z.object({
  reason: z.string().trim().max(300).optional(),
});

export const trackArticleViewSchema = z.object({
  articleId: objectIdSchema,
  locale: z.enum(["bn", "en"]),
  referrer: z.string().trim().max(500).optional(),
});

export const analyticsQuerySchema = z.object({
  range: z.enum(["7d", "30d", "90d", "custom"]).default("30d"),
  from: z.string().trim().optional(),
  to: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const CALENDAR_STATUSES = [
  "DRAFT",
  "PENDING_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
] as const;

export const calendarQuerySchema = z.object({
  from: z.string().trim(),
  to: z.string().trim(),
  status: z.enum(CALENDAR_STATUSES).optional(),
  author: objectIdSchema.optional(),
  category: objectIdSchema.optional(),
  locale: z.enum(["bn", "en"]).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(150),
});

export const newsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  locale: z.enum(["bn", "en"]).optional(),
  category: objectIdSchema.optional(),
  author: objectIdSchema.optional(),
  status: z.enum(ARTICLE_STATUSES).optional(),
  search: z.string().trim().max(120).optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
});

export const rejectNewsSchema = z.object({
  reason: z.string().trim().min(5).max(500),
});

export const createCategorySchema = z.object({
  name: localizedStringSchema,
  slug: localizedSlugSchema,
  description: z
    .object({
      bn: z.string().trim().optional(),
      en: z.string().trim().optional(),
    })
    .optional(),
  image: z.string().trim().optional(),
  sortOrder: z.number().int().min(0).default(0),
});

export const updateCategorySchema = createCategorySchema.partial().extend({
  status: z.enum(["ACTIVE", "ARCHIVED"]).optional(),
});

export const createAuthorSchema = z.object({
  name: localizedStringSchema,
  slug: localizedSlugSchema,
  biography: z
    .object({
      bn: z.string().trim().optional(),
      en: z.string().trim().optional(),
    })
    .optional(),
  designation: z
    .object({
      bn: z.string().trim().optional(),
      en: z.string().trim().optional(),
    })
    .optional(),
  avatar: z.string().trim().optional(),
  initials: z.string().trim().max(4).optional(),
  social: z
    .object({
      x: z.string().trim().url().optional(),
      email: z.string().trim().email().optional(),
    })
    .optional(),
  user: objectIdSchema.optional(),
});

export const updateAuthorSchema = createAuthorSchema.partial();
