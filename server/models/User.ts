// server/models/User.ts
import mongoose, { Document, Schema } from "mongoose";
import bcrypt from "bcrypt";

// ⭐ 1. Добавяме fullName към интерфейса
export interface IUser extends Document {
    username: string;
    password: string;
    isAdmin: boolean;
    fullName?: string; // Пълното име на администратора/автора
}

const UserSchema: Schema = new Schema({
    // ⭐ 2. Добавяме fullName към схемата
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false },
    fullName: { type: String, required: false, trim: true }, // Задължително за авторите, но не за всеки потребител
});

// Hash password before saving (логиката остава същата)
UserSchema.pre<IUser>("save", async function (next) {
    if (!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

export default mongoose.model<IUser>("User", UserSchema);