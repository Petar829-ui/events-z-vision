// server/models/Post.ts
import mongoose, { Schema, Document } from "mongoose";

export interface IPost extends Document {
  numericId?: number;
  title: string;
  slug: string; // <-- ДОБАВЕНО
  excerpt?: string;
  content: string;
  author: string;
  date: Date;
  category: string;
  image: string;
  readTime: string;
}

const PostSchema: Schema = new Schema(
  {
    numericId: { type: Number, unique: true, index: true },
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true }, // <-- ДОБАВЕНО
    excerpt: { type: String },
    content: { type: String, required: true },
    author: { type: String, required: true },
    date: { type: Date, required: true },
    category: { type: String, required: true },
    image: { type: String, required: true },
    readTime: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IPost>("Post", PostSchema);