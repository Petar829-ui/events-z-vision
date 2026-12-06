import express, { Request, Response } from "express";
import Category from "../models/Category";
import Partner from "../models/Partners";
import { uploadPartners } from "../middlewares/uploadPartners";
import { isAdmin } from "../middlewares/isAdmin"; // Добавяне на авторизационен middleware
import fs from 'fs'; // ⭐ НОВО: За изтриване на файлове
import path from 'path'; // ⭐ НОВО: За работа с пътища
import { UPLOAD_ROOT_PATH } from '../config/paths';

// Добавяне на express-validator за валидация/санитаризация
const expressValidator = require('express-validator');
const body = expressValidator.body;
const validationResult = expressValidator.validationResult;

const router = express.Router();

// ⭐ НОВА ПОМОЩНА ФУНКЦИЯ: Генериране на абсолютен път към логото
const getPartnerImagePath = (imagePath: string): string => {
    if (!imagePath) return '';
    // Пример: /images/partners/1717395048866-logo.jpg
    const filename = imagePath.split('/').pop();
    // Използваме .. / .. / public, за да достигнем до public директорията от routes
    return path.join(UPLOAD_ROOT_PATH, 'images', 'partners', filename || '');
};

/**
 * CATEGORY ROUTES 
 */

// 1. Create Category (Само за администратори)
router.post("/categories", 
    isAdmin, // ЗАЩИТА
    [
        body('title').isString().trim().escape().notEmpty(),
        body('description').optional({ checkFalsy: true }).isString().trim().escape(),
    ],
    async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }
        
        const { title, description } = req.body;
        
        // title/description са проверени и санитаризирани
        const category = new Category({ title, description });
        await category.save();
        res.status(201).json(category);
    } catch (err: any) {
        console.error("Error creating category:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// 2. Get All Categories (Публично)
router.get("/categories", async (_req: Request, res: Response) => {
    try {
        const categories = await Category.find().sort({ createdAt: -1 });
        res.json(categories);
    } catch (err: any) {
        console.error("Error fetching categories:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// 3. Update Category (Само за администратори)
router.put("/categories/:id", 
    isAdmin, // ЗАЩИТА
    [
        body('title').optional().isString().trim().escape(),
        body('description').optional({ checkFalsy: true }).isString().trim().escape(),
    ],
    async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }

        const { id } = req.params;
        const { title, description } = req.body;

        // req.params.id се използва за търсене по _id, което е безопасно
        const updated = await Category.findByIdAndUpdate(
            id,
            { title, description },
            { new: true }
        );

        if (!updated) return res.status(404).json({ message: "Category not found" });
        res.json(updated);
    } catch (err: any) {
        console.error("Error updating category:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// 4. Delete Category (Само за администратори)
router.delete("/categories/:id", isAdmin, async (req: Request, res: Response) => { // ЗАЩИТА
    try {
        const { id } = req.params;
        const deleted = await Category.findByIdAndDelete(id);

        if (!deleted) return res.status(404).json({ message: "Category not found" });
        res.json({ message: "Category deleted successfully" });
    } catch (err: any) {
        console.error("Error deleting category:", err);
        res.status(500).json({ message: "Server error" });
    }
});

/**
 * PARTNER ROUTES
 */

// 5. Create Partner (Само за администратори)
router.post(
    "/partners",
    isAdmin, // ЗАЩИТА
    uploadPartners.single("logo"),
    [
        body('name').isString().trim().escape().notEmpty(),
        // КОРЕКЦИЯ: Премахнато .escape() от link, за да не се екранира URL
        body('link').optional({ checkFalsy: true }).isURL().withMessage('Линкът не е валиден URL.').trim(), 
        body('categoryId').isMongoId().withMessage('Невалиден ID на категория.'),
    ],
    async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            // ⭐ НОВО: Изтриване на файла при грешка във валидацията
            if (req.file) { fs.unlink(req.file.path, () => {}); }
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }

        const { name, link, categoryId } = req.body;
        
        if (!req.file)
            return res.status(400).json({ message: "Logo file is required" });

        // Лого пътят се запазва като публичен URL път: /images/partners/filename
        const logoPath = `/images/partners/${req.file.filename}`;
        const partner = new Partner({ name, link, logo: logoPath, categoryId });
        await partner.save();
        res.status(201).json(partner);
    } catch (err: any) {
        console.error("Error creating partner:", err);
        // ⭐ НОВО: Изтриване на файла при грешка в базата данни
        if (req.file) { fs.unlink(req.file.path, () => {}); } 
        res.status(500).json({ message: "Server error" });
    }
});

// 6. Get All Partners (Публично)
router.get("/partners", async (req: Request, res: Response) => {
    try {
        const partners = await Partner.find().populate("categoryId", "title");
        res.json(partners);
    } catch (err: any) {
        console.error("Error fetching partners:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// 7. Get Partner by ID (Публично)
router.get("/partners/:id", async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const partner = await Partner.findById(id).populate("categoryId", "title");
        if (!partner) return res.status(404).json({ message: "Partner not found" });
        res.json(partner);
    } catch (err: any) {
        console.error("Error fetching partner:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// 8. Update Partner (Само за администратори)
router.put(
    "/partners/:id",
    isAdmin, // ЗАЩИТА
    uploadPartners.single("logo"),
    [
        body('name').optional().isString().trim().escape(),
        // КОРЕКЦИЯ: Премахнато .escape() от link, за да не се екранира URL
        body('link').optional({ checkFalsy: true }).isURL().withMessage('Линкът не е валиден URL.').trim(), 
        body('categoryId').optional().isMongoId().withMessage('Невалиден ID на категория.'),
    ],
    async (req: Request, res: Response) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            // ⭐ НОВО: Изтриване на файла при грешка във валидацията
            if (req.file) { fs.unlink(req.file.path, () => {}); }
            return res.status(400).json({ message: 'Невалидни данни.', errors: errors.array() });
        }
        
        const { id } = req.params;
        const { name, link, categoryId } = req.body;

        const updateData: any = { name, link, categoryId };
        
        // ⭐ ВАЖНО: ЛОГИКА ЗА ИЗТРИВАНЕ НА СТАР ФАЙЛ ПРИ КАЧВАНЕ НА НОВ
        if (req.file) {
            // 1. Намираме съществуващия партньор, за да вземем стария път
            const existingPartner = await Partner.findById(id);
            if (existingPartner && existingPartner.logo) {
                const oldPath = getPartnerImagePath(existingPartner.logo);
                // 2. Изтриваме стария файл
                if (fs.existsSync(oldPath)) {
                    fs.unlink(oldPath, (err) => {
                        if (err) console.error("Failed to delete old partner logo:", err);
                    });
                }
            }
            // 3. Записваме новия публичен път
            updateData.logo = `/images/partners/${req.file.filename}`;
        }

        const updated = await Partner.findByIdAndUpdate(id, updateData, { new: true }).populate(
            "categoryId",
            "title"
        );
        if (!updated) return res.status(404).json({ message: "Partner not found" });
        res.json(updated);
    } catch (err: any) {
        console.error("Error updating partner:", err);
        // ⭐ НОВО: Изтриване на файла при грешка в базата данни
        if (req.file) { fs.unlink(req.file.path, () => {}); }
        res.status(500).json({ message: "Server error" });
    }
});

// 9. Delete Partner (Само за администратори)
router.delete("/partners/:id", isAdmin, async (req: Request, res: Response) => { // ЗАЩИТА
    try {
        const { id } = req.params;
        
        // Първо намираме партньора, за да изтрием логото
        const partner = await Partner.findById(id);
        if (!partner) return res.status(404).json({ message: "Partner not found" });

        // ⭐ ВАЖНО: ЛОГИКА ЗА ИЗТРИВАНЕ НА ФАЙЛА ОТ ФАЙЛОВАТА СИСТЕМА
        if (partner.logo) {
            const imagePath = getPartnerImagePath(partner.logo);
            if (fs.existsSync(imagePath)) {
                fs.unlink(imagePath, (err) => {
                    if (err) console.error("Failed to delete partner logo on deletion:", err);
                });
            }
        }

        const deleted = await Partner.findByIdAndDelete(id);
        
        res.json({ message: "Partner deleted successfully" });
    } catch (err: any) {
        console.error("Error deleting partner:", err);
        res.status(500).json({ message: "Server error" });
    }
});

// 10. Partner Request (Публично)
router.post("/requests", async (req: Request, res: Response) => {
    // ... (Липсващият рут за заявки, ако трябва да бъде добавен, може да се имплементира тук)
    // Тъй като не е част от проблема с логото и липсва в подадения код, го пропускам за момента.

    res.status(501).json({ message: "Not Implemented - Request route for partner submission" });
});

export default router;
