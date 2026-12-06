import mongoose, { Document, Schema } from "mongoose";

export interface IMessage extends Document {
  name: string;
  company?: string;       // <-- добавено
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isRead: boolean;
  isArchived: boolean;
  archivedAt: Date | null;
  createdAt: Date;
}

const MessageSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    company: { type: String }, // <-- добавено поле
    email: { type: String, required: true },
    phone: { type: String },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false },
    archivedAt: { type: Date, default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// TTL индекс: автоматично изтрива съобщенията 30 дни след архивиране
MessageSchema.index({ archivedAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export default mongoose.model<IMessage>("Message", MessageSchema);