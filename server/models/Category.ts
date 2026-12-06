import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
  title: string;
  description?: string;
}

const CategorySchema: Schema = new Schema(
  {
    title: { type: String, required: true, unique: true },
    description: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<ICategory>("Category", CategorySchema);