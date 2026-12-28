import mongoose, { type Document, type Model, Schema, Types } from "mongoose";

export interface IMedia extends Document {
  publicId: string;
  url: string;
  secureUrl: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  mimeType: string;
  originalFilename: string;
  altText?: string;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const MediaSchema = new Schema<IMedia>(
  {
    publicId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    url: { type: String, required: true, trim: true },
    secureUrl: { type: String, required: true, trim: true },
    format: { type: String, required: true, trim: true },
    bytes: { type: Number, required: true, min: 1 },
    width: { type: Number },
    height: { type: Number },
    mimeType: { type: String, required: true, trim: true },
    originalFilename: { type: String, required: true, trim: true },
    altText: { type: String, trim: true },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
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

export const MediaModel: Model<IMedia> =
  mongoose.models.Media || mongoose.model<IMedia>("Media", MediaSchema);
