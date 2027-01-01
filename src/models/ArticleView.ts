import mongoose, { type Document, type Model, Schema, Types } from "mongoose";

export type ReferrerCategory =
  | "direct"
  | "internal"
  | "search"
  | "social"
  | "external";

export interface IArticleView extends Document {
  articleId: Types.ObjectId;
  locale: "bn" | "en";
  visitorKey: string;
  referrerCategory: ReferrerCategory;
  dateKey: string;
  viewedAt: Date;
}

const ArticleViewSchema = new Schema<IArticleView>(
  {
    articleId: {
      type: Schema.Types.ObjectId,
      ref: "News",
      required: true,
      index: true,
    },
    locale: {
      type: String,
      enum: ["bn", "en"],
      required: true,
    },
    visitorKey: {
      type: String,
      required: true,
      trim: true,
    },
    referrerCategory: {
      type: String,
      enum: ["direct", "internal", "search", "social", "external"],
      default: "direct",
    },
    dateKey: {
      type: String,
      required: true,
      trim: true,
    },
    viewedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  },
);

ArticleViewSchema.index({ articleId: 1, visitorKey: 1, locale: 1, viewedAt: -1 });
ArticleViewSchema.index({ viewedAt: -1, locale: 1 });
ArticleViewSchema.index({ dateKey: 1, articleId: 1 });
ArticleViewSchema.index({ articleId: 1, viewedAt: -1 });

export const ArticleViewModel: Model<IArticleView> =
  (mongoose.models.ArticleView as Model<IArticleView>) ||
  mongoose.model<IArticleView>("ArticleView", ArticleViewSchema);
