"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const Category_1 = __importDefault(require("../models/Category"));
const Partners_1 = __importDefault(require("../models/Partners"));
const uploadPartners_1 = require("../middlewares/uploadPartners");
const isAdmin_1 = require("../middlewares/isAdmin"); // Добавяне на авторизационен middleware
const fs_1 = __importDefault(require("fs")); // ⭐ НОВО: За изтриване на файлове
const path_1 = __importDefault(require("path")); // ⭐ НОВО: За работа с пътища
const paths_1 = require("../config/paths");
// Добавяне на express-validator за валидация/санитаризация
const expressValidator = require('express-validator');
const body = expressValidator.body;
const validationResult = expressValidator.validationResult;
const router = express_1.default.Router();
// ⭐ НОВА ПОМОЩНА ФУНКЦИЯ: Генериране на абсолютен път към логото
const getPartnerImagePath = (imagePath) => {
    if (!imagePath)
        return '';
    // Пример: /images/partners/1717395048866-logo.jpg
    const filename = imagePath.split('/').pop();
    // Използваме .. / .. / public, за да достигнем до public директорията от routes
    return path_1.default.join(paths_1.UPLOAD_ROOT_PATH, 'images', 'partners', filename || '');
};
/**
 * CATEGORY ROUTES
 */
// 1. Create Category (Само за администратори)
router.post("/categories", isAdmin_1.isAdmin, // ЗАЩИТА
[
    body('title').isString().trim().escape().notEmpty(),
    body('description').optional({ checkFalsy: true }).isString().trim().escape(),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }
        const { title, description } = req.body;
        // title/description са проверени и санитаризирани
        const category = new Category_1.default({ title, description });
        await category.save();
        res.status(201).json(category);
    }
    catch (err) {
        console.error("Error creating category:", err);
        res.status(500).json({ message: "Server error" });
    }
});
// 2. Get All Categories (Публично)
router.get("/categories", async (_req, res) => {
    try {
        const categories = await Category_1.default.find().sort({ createdAt: -1 });
        res.json(categories);
    }
    catch (err) {
        console.error("Error fetching categories:", err);
        res.status(500).json({ message: "Server error" });
    }
});
// 3. Update Category (Само за администратори)
router.put("/categories/:id", isAdmin_1.isAdmin, // ЗАЩИТА
[
    body('title').optional().isString().trim().escape(),
    body('description').optional({ checkFalsy: true }).isString().trim().escape(),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }
        const { id } = req.params;
        const { title, description } = req.body;
        // req.params.id се използва за търсене по _id, което е безопасно
        const updated = await Category_1.default.findByIdAndUpdate(id, { title, description }, { new: true });
        if (!updated)
            return res.status(404).json({ message: "Category not found" });
        res.json(updated);
    }
    catch (err) {
        console.error("Error updating category:", err);
        res.status(500).json({ message: "Server error" });
    }
});
// 4. Delete Category (Само за администратори)
router.delete("/categories/:id", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await Category_1.default.findByIdAndDelete(id);
        if (!deleted)
            return res.status(404).json({ message: "Category not found" });
        res.json({ message: "Category deleted successfully" });
    }
    catch (err) {
        console.error("Error deleting category:", err);
        res.status(500).json({ message: "Server error" });
    }
});
/**
 * PARTNER ROUTES
 */
// 5. Create Partner (Само за администратори)
router.post("/partners", isAdmin_1.isAdmin, // ЗАЩИТА
uploadPartners_1.uploadPartners.single("logo"), [
    body('name').isString().trim().escape().notEmpty(),
    // КОРЕКЦИЯ: Премахнато .escape() от link, за да не се екранира URL
    body('link').optional({ checkFalsy: true }).isURL().withMessage('Линкът не е валиден URL.').trim(),
    body('categoryId').isMongoId().withMessage('Невалиден ID на категория.'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            // ⭐ НОВО: Изтриване на файла при грешка във валидацията
            if (req.file) {
                fs_1.default.unlink(req.file.path, () => { });
            }
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }
        const { name, link, categoryId } = req.body;
        if (!req.file)
            return res.status(400).json({ message: "Logo file is required" });
        // Лого пътят се запазва като публичен URL път: /images/partners/filename
        const logoPath = `/images/partners/${req.file.filename}`;
        const partner = new Partners_1.default({ name, link, logo: logoPath, categoryId });
        await partner.save();
        res.status(201).json(partner);
    }
    catch (err) {
        console.error("Error creating partner:", err);
        // ⭐ НОВО: Изтриване на файла при грешка в базата данни
        if (req.file) {
            fs_1.default.unlink(req.file.path, () => { });
        }
        res.status(500).json({ message: "Server error" });
    }
});
// 6. Get All Partners (Публично)
router.get("/partners", async (req, res) => {
    try {
        const partners = await Partners_1.default.find().populate("categoryId", "title");
        res.json(partners);
    }
    catch (err) {
        console.error("Error fetching partners:", err);
        res.status(500).json({ message: "Server error" });
    }
});
// 7. Get Partner by ID (Публично)
router.get("/partners/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const partner = await Partners_1.default.findById(id).populate("categoryId", "title");
        if (!partner)
            return res.status(404).json({ message: "Partner not found" });
        res.json(partner);
    }
    catch (err) {
        console.error("Error fetching partner:", err);
        res.status(500).json({ message: "Server error" });
    }
});
// 8. Update Partner (Само за администратори)
router.put("/partners/:id", isAdmin_1.isAdmin, // ЗАЩИТА
uploadPartners_1.uploadPartners.single("logo"), [
    body('name').optional().isString().trim().escape(),
    // КОРЕКЦИЯ: Премахнато .escape() от link, за да не се екранира URL
    body('link').optional({ checkFalsy: true }).isURL().withMessage('Линкът не е валиден URL.').trim(),
    body('categoryId').optional().isMongoId().withMessage('Невалиден ID на категория.'),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            // ⭐ НОВО: Изтриване на файла при грешка във валидацията
            if (req.file) {
                fs_1.default.unlink(req.file.path, () => { });
            }
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }
        const { id } = req.params;
        const { name, link, categoryId } = req.body;
        const updateData = { name, link, categoryId };
        // ⭐ ВАЖНО: ЛОГИКА ЗА ИЗТРИВАНЕ НА СТАР ФАЙЛ ПРИ КАЧВАНЕ НА НОВ
        if (req.file) {
            // 1. Намираме съществуващия партньор, за да вземем стария път
            const existingPartner = await Partners_1.default.findById(id);
            if (existingPartner && existingPartner.logo) {
                const oldPath = getPartnerImagePath(existingPartner.logo);
                // 2. Изтриваме стария файл
                if (fs_1.default.existsSync(oldPath)) {
                    fs_1.default.unlink(oldPath, (err) => {
                        if (err)
                            console.error("Failed to delete old partner logo:", err);
                    });
                }
            }
            // 3. Записваме новия публичен път
            updateData.logo = `/images/partners/${req.file.filename}`;
        }
        const updated = await Partners_1.default.findByIdAndUpdate(id, updateData, { new: true }).populate("categoryId", "title");
        if (!updated)
            return res.status(404).json({ message: "Partner not found" });
        res.json(updated);
    }
    catch (err) {
        console.error("Error updating partner:", err);
        // ⭐ НОВО: Изтриване на файла при грешка в базата данни
        if (req.file) {
            fs_1.default.unlink(req.file.path, () => { });
        }
        res.status(500).json({ message: "Server error" });
    }
});
// 9. Delete Partner (Само за администратори)
router.delete("/partners/:id", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        // Първо намираме партньора, за да изтрием логото
        const partner = await Partners_1.default.findById(id);
        if (!partner)
            return res.status(404).json({ message: "Partner not found" });
        // ⭐ ВАЖНО: ЛОГИКА ЗА ИЗТРИВАНЕ НА ФАЙЛА ОТ ФАЙЛОВАТА СИСТЕМА
        if (partner.logo) {
            const imagePath = getPartnerImagePath(partner.logo);
            if (fs_1.default.existsSync(imagePath)) {
                fs_1.default.unlink(imagePath, (err) => {
                    if (err)
                        console.error("Failed to delete partner logo on deletion:", err);
                });
            }
        }
        const deleted = await Partners_1.default.findByIdAndDelete(id);
        res.json({ message: "Partner deleted successfully" });
    }
    catch (err) {
        console.error("Error deleting partner:", err);
        res.status(500).json({ message: "Server error" });
    }
});
// 10. Partner Request (Публично)
router.post("/requests", async (req, res) => {
    // ... (Липсващият рут за заявки, ако трябва да бъде добавен, може да се имплементира тук)
    // Тъй като не е част от проблема с логото и липсва в подадения код, го пропускам за момента.
    res.status(501).json({ message: "Not Implemented - Request route for partner submission" });
});
exports.default = router;
