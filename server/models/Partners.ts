import mongoose, { Schema, Document } from "mongoose";

export interface IPartner extends Document {
  name: string;
  link?: string;
  logo: string;
  categoryId: mongoose.Types.ObjectId;
}

const PartnerSchema: Schema = new Schema(
  {
    name: { type: String, required: true },
    link: { type: String },
    logo: { type: String, required: true }, // пътя към логото
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IPartner>("Partner", PartnerSchema);