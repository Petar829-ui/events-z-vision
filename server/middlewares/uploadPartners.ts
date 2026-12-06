import multer from "multer";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { UPLOAD_ROOT_PATH } from "../config/paths";

dotenv.config();


// Папка за партньорските изображения (динамично 'public' или 'public_html')
const uploadDir = path.join(UPLOAD_ROOT_PATH, "images", "partners");

// Ако папката не съществува – създаваме я
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

export const uploadPartners = multer({ storage });
