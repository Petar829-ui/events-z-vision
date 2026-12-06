"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/routes/posts.ts
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose")); // <-- ДОБАВЕНО
const Post_1 = __importDefault(require("../models/Post"));
const isAdmin_1 = require("../middlewares/isAdmin");
// Добавяме express-validator за валидация/санитаризация
const expressValidator = require('express-validator');
const body = expressValidator.body;
const validationResult = expressValidator.validationResult;
const router = (0, express_1.Router)();
/* Helpers */
const stripHtml = (html) => {
    if (!html)
        return "";
    return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
};
const generateExcerpt = (content, length = 250) => {
    const text = stripHtml(content || "");
    if (!text)
        return "";
    return text.length > length ? text.substring(0, length).trim() + "…" : text;
};
// <-- НОВА ФУНКЦИЯ: Генерира уникален slug
const generateSlug = async (title) => {
    // 1. Създаваме "чист" slug, който запазва кирилица, букви, цифри и тирета
    const baseSlug = title
        .toLowerCase()
        .replace(/<[^>]*>/g, "") // Махаме HTML
        .replace(/&nbsp;/g, " ") // Махаме &nbsp;
        .replace(/[^\w\sа-я-]/g, "") // Махаме всичко, което не е буква, цифра, интервал, кирилица или тире
        .replace(/\s+/g, "-") // Заменяме интервали с тирета
        .replace(/-+/g, "-") // Махаме двойни тирета
        .trim();
    // 2. Проверяваме за уникалност
    let slug = baseSlug;
    let counter = 1;
    // Търсим в базата данни дали вече съществува такъв slug
    while (await Post_1.default.findOne({ slug })) {
        // Ако съществува, добавяме -1, -2, -3 и т.н.
        slug = `${baseSlug}-${counter}`;
        counter++;
    }
    return slug;
};
// ⭐ АКТУАЛИЗИРАН: Използваме подаденото пълно име от формата или username-а като резерва.
const getAuthor = (bodyAuthor, reqUserUsername) => {
    if (bodyAuthor)
        return bodyAuthor; // Предпочитаме ПЪЛНОТО ИМЕ, изпратено от Front-End.
    return reqUserUsername || "Unknown"; // Резервен вариант: username или "Unknown".
};
/* GET /posts -> list all posts, newest first (numericId desc fallback date desc) (Публично) */
router.get("/", async (req, res) => {
    try {
        const posts = await Post_1.default.find().sort({ numericId: -1, date: -1 });
        res.json(posts);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при взимане на блоговете", error: err });
    }
});
/* GET /posts/:id -> numericId, Mongo _id ИЛИ SLUG (Публично) */
router.get("/:id", async (req, res) => {
    try {
        const param = req.params.id;
        let post = null;
        // 1. Проверява дали е numericId
        if (!isNaN(Number(param))) {
            post = await Post_1.default.findOne({ numericId: parseInt(param, 10) });
        }
        // 2. Проверява дали е валидно Mongo _id
        else if (mongoose_1.default.Types.ObjectId.isValid(param)) {
            post = await Post_1.default.findById(param);
        }
        // 3. Ако не е нито едно от горните, ТЪРСИ ПО SLUG
        if (!post && typeof param === 'string') {
            post = await Post_1.default.findOne({ slug: param });
        }
        if (!post)
            return res.status(404).json({ message: "Блогът не е намерен" });
        return res.json(post);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при зареждането на блога", error: err });
    }
});
/* POST /posts -> create (admin only) */
router.post("/", isAdmin_1.isAdmin, [
    body('title').isString().trim().escape().notEmpty(),
    body('image').isString().trim().notEmpty(),
    body('readTime').optional({ checkFalsy: true }).isString().trim().escape(),
    body('category').optional({ checkFalsy: true }).isString().trim().escape(),
    body('content').isString().trim().notEmpty(),
    body('date').optional({ checkFalsy: true }).isISO8601().toDate(),
    // ⭐ ВКЛЮЧЕНО: Валидираме подадения автор (пълно име)
    body('author').optional().isString().trim().escape(),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни за блог пост.', errors: errors.array() });
        }
        const { title, content, date, category, image, readTime, author } = req.body;
        if (!title || !content || !image) {
            return res.status(400).json({ message: "Задължителни полета: title, content, image" });
        }
        const excerpt = generateExcerpt(content);
        // ⭐ ИЗПОЛЗВАМЕ АКТУАЛИЗИРАНАТА ЛОГИКА
        const authorName = getAuthor(author, req.user?.username);
        // <-- НОВО: Генерираме slug
        const slug = await generateSlug(title);
        const allPosts = await Post_1.default.find().sort({ numericId: 1 });
        let nextNumericId = 1;
        for (let i = 0; i < allPosts.length; i++) {
            if (allPosts[i].numericId !== i + 1) {
                nextNumericId = i + 1;
                break;
            }
            nextNumericId = allPosts.length + 1;
        }
        const post = new Post_1.default({
            numericId: nextNumericId,
            title,
            slug, // <-- ДОБАВЕНО
            content,
            excerpt,
            author: authorName, // <-- Вече е пълното име от Front-End
            date: date ? new Date(date) : new Date(),
            category: category || "Общо",
            image,
            readTime: readTime ? String(readTime) : "1",
        });
        await post.save();
        res.status(201).json({ message: "Блогът е публикуван успешно", post });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при публикуването на блога", error: err });
    }
});
/* PUT /posts/:id -> update by numericId or _id (admin only) */
router.put("/:id", isAdmin_1.isAdmin, [
    body('title').optional().isString().trim().escape(),
    body('image').optional().isString().trim(),
    body('readTime').optional({ checkFalsy: true }).isString().trim().escape(),
    body('category').optional({ checkFalsy: true }).isString().trim().escape(),
    body('content').optional().isString().trim(),
    body('date').optional({ checkFalsy: true }).isISO8601().toDate(),
    // ⭐ ВКЛЮЧЕНО: Валидираме подадения автор (пълно име)
    body('author').optional().isString().trim().escape(),
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни за блог пост.', errors: errors.array() });
        }
        const id = req.params.id;
        const { title, content, date, category, image, readTime, author } = req.body;
        const update = {};
        if (title) {
            update.title = title;
            // <-- НОВО: Генерираме нов slug, САМО ако заглавието се променя
            update.slug = await generateSlug(title);
        }
        if (content) {
            update.content = content;
            update.excerpt = generateExcerpt(content);
        }
        if (date)
            update.date = new Date(date);
        if (category)
            update.category = category;
        if (image)
            update.image = image;
        if (readTime)
            update.readTime = String(readTime);
        // ⭐ АКТУАЛИЗИРАМЕ АВТОРА САМО АКО Е ПОДДЕН В REQ.BODY
        if (author) {
            update.author = author;
        }
        let post = null;
        if (!isNaN(Number(id))) {
            const numericId = parseInt(id, 10);
            post = await Post_1.default.findOneAndUpdate({ numericId }, { $set: update }, { new: true });
        }
        else {
            post = await Post_1.default.findByIdAndUpdate(id, { $set: update }, { new: true });
        }
        if (!post)
            return res.status(404).json({ message: "Блогът не е намерен" });
        res.json({ message: "Блогът е редактиран успешно", post });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при редактирането на блога", error: err });
    }
});
/* DELETE /posts/:id -> delete by numericId or _id (admin only) */
router.delete("/:id", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const id = req.params.id;
        let post = null;
        if (!isNaN(Number(id))) {
            const numericId = parseInt(id, 10);
            post = await Post_1.default.findOneAndDelete({ numericId });
            if (!post)
                return res.status(404).json({ message: "Блогът не е намерен" });
            // Пренареждане на numericId
            await Post_1.default.updateMany({ numericId: { $gt: numericId } }, { $inc: { numericId: -1 } });
        }
        else {
            post = await Post_1.default.findByIdAndDelete(id);
            if (!post)
                return res.status(404).json({ message: "Блогът не е намерен" });
            // Пренареждане на numericId
            await Post_1.default.updateMany({ numericId: { $gt: post.numericId } }, { $inc: { numericId: -1 } });
        }
        res.json({ message: "Блогът е изтрит успешно" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при изтриването на блога", error: err });
    }
});
exports.default = router;
