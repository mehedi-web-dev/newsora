import mongoose, { type Document, type Model, Schema } from "mongoose";

export interface ISystemSetupLock extends Document<string> {
  _id: string;
  completed: boolean;
  lockedAt: Date;
}

const SystemSetupLockSchema = new Schema<ISystemSetupLock>(
  {
    _id: {
      type: String,
      required: true,
    },
    completed: {
      type: Boolean,
      required: true,
      default: false,
    },
    lockedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

export const SystemSetupLockModel: Model<ISystemSetupLock> =
  mongoose.models.SystemSetupLock ||
  mongoose.model<ISystemSetupLock>("SystemSetupLock", SystemSetupLockSchema);
