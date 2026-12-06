import mongoose, { Schema, Document } from "mongoose";

export interface IAboutMember extends Document {
  name: string;
  description: string;
  allowedAdmins: string[]; // кой админ може да редактира
}

const AboutMemberSchema: Schema = new Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  allowedAdmins: [{ type: String, required: true }],
});

export default mongoose.model<IAboutMember>("AboutMember", AboutMemberSchema);