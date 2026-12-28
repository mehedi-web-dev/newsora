import mongoose, { type Document, type Model, Schema } from "mongoose";
import type { LocalizedField } from "@/types/backend";

export interface ICategory extends Document {
  name: LocalizedField;
  slug: LocalizedField;
  description: LocalizedField;
  image?: string;
  status: "ACTIVE" | "ARCHIVED";
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    slug: {
      bn: { type: String, trim: true, lowercase: true },
      en: { type: String, trim: true, lowercase: true },
    },
    description: {
      bn: { type: String, trim: true },
      en: { type: String, trim: true },
    },
    image: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["ACTIVE", "ARCHIVED"],
      required: true,
      default: "ACTIVE",
      index: true,
    },
    sortOrder: {
      type: Number,
      required: true,
      default: 0,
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

CategorySchema.index({ "slug.bn": 1 }, { unique: true, sparse: true });
CategorySchema.index({ "slug.en": 1 }, { unique: true, sparse: true });
CategorySchema.index({ sortOrder: 1 });

export const CategoryModel: Model<ICategory> =
  mongoose.models.Category ||
  mongoose.model<ICategory>("Category", CategorySchema);
