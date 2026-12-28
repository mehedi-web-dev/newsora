import mongoose, { type Document, type Model, Schema, Types } from "mongoose";
import type { LocalizedField } from "@/types/backend";

export interface IAuthor extends Document {
  name: LocalizedField;
  slug: LocalizedField;
  biography: LocalizedField;
  designation: LocalizedField;
  avatar?: string;
  initials?: string;
  social?: {
    x?: string;
    email?: string;
  };
  user?: Types.ObjectId;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AuthorSchema = new Schema<IAuthor>(
  {
    name: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    slug: {
      bn: { type: String, trim: true, lowercase: true },
      en: { type: String, trim: true, lowercase: true },
    },
    biography: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    designation: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    avatar: { type: String, trim: true },
    initials: { type: String, trim: true, maxlength: 4 },
    social: {
      x: { type: String, trim: true },
      email: { type: String, trim: true },
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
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

AuthorSchema.index({ "slug.bn": 1 }, { unique: true, sparse: true });
AuthorSchema.index({ "slug.en": 1 }, { unique: true, sparse: true });

export const AuthorModel: Model<IAuthor> =
  mongoose.models.Author || mongoose.model<IAuthor>("Author", AuthorSchema);
