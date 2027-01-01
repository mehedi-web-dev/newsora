import mongoose, { type Document, type Model, Schema, Types } from "mongoose";
import { ARTICLE_STATUSES, type ArticleStatus, type LocalizedField } from "@/types/backend";

export interface INewsRevisionSnapshot {
  title: LocalizedField;
  slug: LocalizedField;
  excerpt: LocalizedField;
  content: LocalizedField;
  featuredImage: string;
  imageCaption?: LocalizedField;
  category: Types.ObjectId;
  author: Types.ObjectId;
  tags: string[];
  translationKey: string;
  isFeatured: boolean;
  isBreaking: boolean;
  seo?: {
    metaTitle?: LocalizedField;
    metaDescription?: LocalizedField;
    ogImage?: string;
  };
  status: ArticleStatus;
}

export interface INewsRevision extends Document {
  articleId: Types.ObjectId;
  revisionNumber: number;
  isInitial: boolean;
  changeSummary: string;
  reason?: string;
  snapshot: INewsRevisionSnapshot;
  editor: Types.ObjectId;
  editorName: string;
  editorRole: string;
  createdAt: Date;
  updatedAt: Date;
}

const LocalizedTextSchema = {
  bn: { type: String, trim: true },
  en: { type: String, trim: true },
};

const NewsRevisionSnapshotSchema = new Schema<INewsRevisionSnapshot>(
  {
    title: LocalizedTextSchema,
    slug: {
      bn: { type: String, trim: true, lowercase: true },
      en: { type: String, trim: true, lowercase: true },
    },
    excerpt: LocalizedTextSchema,
    content: LocalizedTextSchema,
    featuredImage: { type: String, required: true, trim: true },
    imageCaption: LocalizedTextSchema,
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    author: { type: Schema.Types.ObjectId, ref: "Author", required: true },
    tags: [{ type: String, trim: true }],
    translationKey: { type: String, required: true, trim: true },
    isFeatured: { type: Boolean, default: false },
    isBreaking: { type: Boolean, default: false },
    seo: {
      metaTitle: LocalizedTextSchema,
      metaDescription: LocalizedTextSchema,
      ogImage: { type: String, trim: true },
    },
    status: {
      type: String,
      enum: ARTICLE_STATUSES,
      required: true,
    },
  },
  { _id: false },
);

const NewsRevisionSchema = new Schema<INewsRevision>(
  {
    articleId: {
      type: Schema.Types.ObjectId,
      ref: "News",
      required: true,
      index: true,
    },
    revisionNumber: {
      type: Number,
      required: true,
      min: 1,
    },
    isInitial: {
      type: Boolean,
      default: false,
    },
    changeSummary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    reason: {
      type: String,
      trim: true,
      maxlength: 300,
    },
    snapshot: {
      type: NewsRevisionSnapshotSchema,
      required: true,
    },
    editor: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    editorName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    editorRole: {
      type: String,
      required: true,
      trim: true,
      maxlength: 40,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        ret.id = String(ret._id);
        delete ret.__v;
        return ret;
      },
    },
  },
);

NewsRevisionSchema.index({ articleId: 1, revisionNumber: 1 }, { unique: true });
NewsRevisionSchema.index({ articleId: 1, createdAt: -1 });

export const NewsRevisionModel: Model<INewsRevision> =
  (mongoose.models.NewsRevision as Model<INewsRevision>) ||
  mongoose.model<INewsRevision>("NewsRevision", NewsRevisionSchema);
