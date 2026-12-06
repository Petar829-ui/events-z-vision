"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/routes/uploads.ts
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const isAdmin_1 = require("../middlewares/isAdmin");
const paths_1 = require("../config/paths");
const router = (0, express_1.Router)();
// ⭐ НОВА АБСОЛЮТНА ПЪТЕКА (ЗА SUPERHOSTING):
// Това е коренът на публичните файлове.
// ⭐ Добавяме основния URL от environment променливите
// Той трябва да е 'https://eventszvision.bg'
const BASE_URL = process.env.FRONTEND_URL || "http://localhost:5000";
// Път за съхранение на блог изображенията
// ✅ КОРЕКЦИЯ: Използваме абсолютния път за хостинга
const uploadPath = path_1.default.join(paths_1.UPLOAD_ROOT_PATH, "images", "blogs");
// Уверяваме се, че папката съществува
if (!fs_1.default.existsSync(uploadPath)) {
    // Внимание: Трябва да имате права за запис в тази папка на SuperHosting
    fs_1.default.mkdirSync(uploadPath, { recursive: true });
}
// ФУНКЦИЯ ЗА ОГРАНИЧАВАНЕ НА ТИПА ФАЙЛОВЕ (Само изображения)
const fileFilter = (_req, file, cb) => {
    // Разрешаваме само JPEG, PNG, GIF, WEBP
    if (file.mimetype.match(/image\/(jpeg|png|gif|webp)$/)) {
        cb(null, true);
    }
    else {
        // Забраняваме файла
        cb(new Error("Невалиден тип файл. Разрешени са само изображения (jpeg, png, gif, webp)."));
    }
};
// Настройка на multer
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        // Използваме вече дефинирания абсолютен път
        cb(null, uploadPath);
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path_1.default.extname(file.originalname));
    },
});
const upload = (0, multer_1.default)({
    storage,
    fileFilter, // Добавяне на филтър
    limits: { fileSize: 20 * 1024 * 1024 } // Ограничение до 20MB, добра практика
});
// POST /uploads/blog-image -> качване на изображение за блог
router.post("/blog-image", isAdmin_1.isAdmin, // КРИТИЧНА ЗАЩИТА: Само администратори могат да качват файлове
upload.single("image"), (req, res) => {
    try {
        if (!req.file) {
            // Multer обработва грешките от fileFilter и лимитите
            return res.status(400).json({ message: "Не е избрано изображение или файлът е невалиден." });
        }
        // 🟢 КОРЕКЦИЯТА ЗА URL е правилна: Добавяме BASE_URL + публичния път /images/blogs
        const imageUrl = `${BASE_URL}/images/blogs/${req.file.filename}`;
        console.log("Uploaded image URL:", imageUrl);
        return res.status(200).json({ imageUrl });
    }
    catch (err) {
        console.error("Upload error:", err);
        // Multer грешките са специфични
        if (err instanceof multer_1.default.MulterError && err.code === "LIMIT_FILE_SIZE") {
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
exports.default = router;
