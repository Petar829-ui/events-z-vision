// server/routes/uploads.ts
import { Router, Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { isAdmin } from "../middlewares/isAdmin";
import { UPLOAD_ROOT_PATH } from "../config/paths";

const router = Router();

// ⭐ НОВА АБСОЛЮТНА ПЪТЕКА (ЗА SUPERHOSTING):
// Това е коренът на публичните файлове.

// ⭐ Добавяме основния URL от environment променливите
// Той трябва да е 'https://eventszvision.bg'
const BASE_URL = process.env.FRONTEND_URL || "http://localhost:5000"; 

// Път за съхранение на блог изображенията
// ✅ КОРЕКЦИЯ: Използваме абсолютния път за хостинга
const uploadPath = path.join(UPLOAD_ROOT_PATH, "images", "blogs");

// Уверяваме се, че папката съществува
if (!fs.existsSync(uploadPath)) {
    // Внимание: Трябва да имате права за запис в тази папка на SuperHosting
    fs.mkdirSync(uploadPath, { recursive: true });
}

// ФУНКЦИЯ ЗА ОГРАНИЧАВАНЕ НА ТИПА ФАЙЛОВЕ (Само изображения)
const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    // Разрешаваме само JPEG, PNG, GIF, WEBP
    if (file.mimetype.match(/image\/(jpeg|png|gif|webp)$/)) {
        cb(null, true);
    } else {
        // Забраняваме файла
        cb(new Error("Невалиден тип файл. Разрешени са само изображения (jpeg, png, gif, webp)."));
    }
};

// Настройка на multer
const storage = multer.diskStorage({
    destination: (_req, _file, cb) => {
        // Използваме вече дефинирания абсолютен път
        cb(null, uploadPath); 
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    },
});

const upload = multer({ 
    storage, 
    fileFilter, // Добавяне на филтър
    limits: { fileSize: 20 * 1024 * 1024 } // Ограничение до 20MB, добра практика
});

// POST /uploads/blog-image -> качване на изображение за блог
router.post(
    "/blog-image",
    isAdmin, // КРИТИЧНА ЗАЩИТА: Само администратори могат да качват файлове
    upload.single("image"),
    (req: Request, res: Response) => {
    try {
        if (!req.file) {
            // Multer обработва грешките от fileFilter и лимитите
            return res.status(400).json({ message: "Не е избрано изображение или файлът е невалиден." });
        }

        // 🟢 КОРЕКЦИЯТА ЗА URL е правилна: Добавяме BASE_URL + публичния път /images/blogs
        const imageUrl = `${BASE_URL}/images/blogs/${req.file.filename}`;
        
        console.log("Uploaded image URL:", imageUrl);
        return res.status(200).json({ imageUrl });
    } catch (err: any) {
        console.error("Upload error:", err);
        
        // Multer грешките са специфични
        if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({ message: "Файлът е твърде голям (максимум 5MB)." });
        }
        if (err.message.includes("Невалиден тип файл")) {
            return res.status(400).json({ message: err.message });
        }

        return res
            .status(500)
            .json({ message: "Грешка при качване на изображението" });
    }
});

export default router;
