import mongoose, { type Document, type Model, Schema, Types } from "mongoose";
import {
  ARTICLE_STATUSES,
  REVIEW_STATUSES,
  type ArticleStatus,
  type LocalizedField,
  type ReviewStatus,
} from "@/types/backend";

export interface IReviewHistoryEntry {
  action: string;
  actorId: Types.ObjectId;
  actorRole: string;
  note?: string;
  at: Date;
}

export interface INews extends Document {
  title: LocalizedField;
  slug: LocalizedField;
  excerpt: LocalizedField;
  content: LocalizedField;
  featuredImage: string;
  imageCaption: LocalizedField;
  category: Types.ObjectId;
  author: Types.ObjectId;
  createdBy: Types.ObjectId;
  tags: string[];
  translationKey: string;
  availableLocales: ("bn" | "en")[];
  status: ArticleStatus;
  reviewStatus: ReviewStatus;
  reviewHistory: IReviewHistoryEntry[];
  rejectionReason?: string;
  isFeatured: boolean;
  isBreaking: boolean;
  isDemo: boolean;
  publishedAt?: Date;
  scheduledAt?: Date;
  seo?: {
    metaTitle?: LocalizedField;
    metaDescription?: LocalizedField;
    ogImage?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ReviewHistorySchema = new Schema<IReviewHistoryEntry>(
  {
    action: { type: String, required: true, trim: true },
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    actorRole: { type: String, required: true, trim: true },
    note: { type: String, trim: true },
    at: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
);

const NewsSchema = new Schema<INews>(
  {
    title: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    slug: {
      bn: { type: String, trim: true, lowercase: true },
      en: { type: String, trim: true, lowercase: true },
    },
    excerpt: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    content: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    featuredImage: {
      type: String,
      required: true,
      trim: true,
    },
    imageCaption: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: "Author",
      required: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tags: [{ type: String, trim: true }],
    translationKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    availableLocales: {
      type: [String],
      enum: ["bn", "en"],
      default: [],
    },
    status: {
      type: String,
      enum: ARTICLE_STATUSES,
      required: true,
      default: "DRAFT",
      index: true,
    },
    reviewStatus: {
      type: String,
      enum: REVIEW_STATUSES,
      required: true,
      default: "NOT_SUBMITTED",
    },
    reviewHistory: {
      type: [ReviewHistorySchema],
      default: [],
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    isFeatured: { type: Boolean, default: false, index: true },
    isBreaking: { type: Boolean, default: false, index: true },
    isDemo: { type: Boolean, default: false },
    publishedAt: { type: Date, index: true },
    scheduledAt: { type: Date, index: true },
    seo: {
      metaTitle: {
        bn: { type: String, trim: true },
        en: { type: String, trim: true },
      },
      metaDescription: {
        bn: { type: String, trim: true },
        en: { type: String, trim: true },
      },
      ogImage: { type: String, trim: true },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  },
);

NewsSchema.index({ "slug.bn": 1 }, { unique: true, sparse: true });
NewsSchema.index({ "slug.en": 1 }, { unique: true, sparse: true });
NewsSchema.index({ status: 1, publishedAt: -1 });
NewsSchema.index({ category: 1, status: 1, publishedAt: -1 });
NewsSchema.index({ author: 1, status: 1, publishedAt: -1 });
NewsSchema.index({ tags: 1 });

export const NewsModel: Model<INews> =
  mongoose.models.News || mongoose.model<INews>("News", NewsSchema);
