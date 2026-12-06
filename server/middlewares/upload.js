"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
// server/middlewares/upload.ts
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const paths_1 = require("../config/paths");
// папка за блог изображения
const uploadDir = path_1.default.join(paths_1.UPLOAD_ROOT_PATH, "images", "blogs");
// ако папката не съществува – създаваме я
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
// ФУНКЦИЯ ЗА ОГРАНИЧАВАНЕ НА ТИПА ФАЙЛОВЕ (Само изображения)
const fileFilter = (_req, file, cb) => {
    // Разрешаваме само JPEG, PNG, GIF, WEBP, AVIF
    if (file.mimetype.match(/image\/(jpeg|png|gif|webp|avif)$/)) {
        cb(null, true);
    }
    else {
        // Отказваме файла
        cb(new Error("Невалиден тип файл. Разрешени са само изображения (jpeg, png, gif, webp, avif)."));
    }
};
const storage = multer_1.default.diskStorage({
    destination: (_, __, cb) => cb(null, uploadDir),
    filename: (_, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + path_1.default.extname(file.originalname));
    },
});
// ДОБАВЯНЕ НА ФИЛТЪР И ЛИМИТИ
exports.upload = (0, multer_1.default)({
    storage,
    fileFilter: fileFilter, // Филтър за типове файлове
    limits: {
        fileSize: 20 * 1024 * 1024 // Максимален размер на файла: 20MB
    }
});
