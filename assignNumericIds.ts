// assignNumericIds.ts
import mongoose from "mongoose";
import dotenv from "dotenv";
import Post, { IPost } from "./server/models/Post"; // провери пътя до Post.ts

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "";
if (!MONGO_URI.trim()) {
  throw new Error("Set MONGO_URI explicitly before running this maintenance script.");
}

async function assignNumericIds() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("🟢 Свързано с MongoDB");

    const posts: IPost[] = await Post.find().sort({ date: 1 }); // сортираме по дата, най-старите първи

    if (posts.length === 0) {
      console.log("⚠️ Няма постове в базата");
      return;
    }

    // bulkWrite операции
    const operations = posts.map((post, idx) => ({
      updateOne: {
        filter: { _id: post._id },
        update: { $set: { numericId: idx + 1 } },
      },
    }));

    await Post.bulkWrite(operations);
    console.log(`✅ Присвоени numericId на ${posts.length} поста`);

  } catch (err) {
    console.error("❌ Грешка при присвояване на numericId:", err);
  } finally {
    await mongoose.disconnect();
    console.log("🔴 Изключено от MongoDB");
  }
}

assignNumericIds();