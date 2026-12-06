import mongoose, { Document, Schema } from "mongoose";

export interface IRequest extends Document {
  companyName: string;
  email: string;
  phone: string;
  serviceType: string;
  description: string;
  isRead: boolean;
  isArchived: boolean;
  archivedAt: Date | null;
  createdAt: Date;
}

const RequestSchema: Schema = new Schema(
  {
    companyName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    serviceType: { type: String, required: true },
    description: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// TTL индекс за автоматично изтриване 30 дни след архивиране
RequestSchema.index({ archivedAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export default mongoose.model<IRequest>("Request", RequestSchema);