// server/middlewares/upload.ts
import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express"; // Добавяме Request за типизиране
import { UPLOAD_ROOT_PATH } from "../config/paths";

// папка за блог изображения
const uploadDir = path.join(UPLOAD_ROOT_PATH, "images", "blogs");

// ако папката не съществува – създаваме я
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ФУНКЦИЯ ЗА ОГРАНИЧАВАНЕ НА ТИПА ФАЙЛОВЕ (Само изображения)
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Разрешаваме само JPEG, PNG, GIF, WEBP, AVIF
    if (file.mimetype.match(/image\/(jpeg|png|gif|webp|avif)$/)) {
        cb(null, true);
    } else {
        // Отказваме файла
        cb(new Error("Невалиден тип файл. Разрешени са само изображения (jpeg, png, gif, webp, avif)."));
    }
};


const storage = multer.diskStorage({
    destination: (_, __, cb) => cb(null, uploadDir),
    filename: (_, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

// ДОБАВЯНЕ НА ФИЛТЪР И ЛИМИТИ
export const upload = multer({ 
    storage, 
    fileFilter: fileFilter, // Филтър за типове файлове
    limits: { 
        fileSize: 20 * 1024 * 1024 // Максимален размер на файла: 20MB
    }
});
