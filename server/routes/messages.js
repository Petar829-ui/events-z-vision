"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server/routes/messages.ts
const express_1 = require("express");
const node_fetch_1 = __importDefault(require("node-fetch"));
const Message_1 = __importDefault(require("../models/Message"));
const isAdmin_1 = require("../middlewares/isAdmin");
// Добавяме express-validator за валидация/санитаризация
const expressValidator = require('express-validator');
const body = expressValidator.body;
const validationResult = expressValidator.validationResult;
const router = (0, express_1.Router)();
// --- 🛡️ НИВО 1: ANTI-SPAM ЗА ЕДИНИЧНО IP ---
const messageCooldown = new Map(); // ip -> timestamp
// Почистване на паметта (Memory Leak Prevention) на всеки 1 час
setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamp] of messageCooldown.entries()) {
        if (now - timestamp > 15 * 60 * 1000) {
            messageCooldown.delete(ip);
        }
    }
}, 60 * 60 * 1000);
// --- 🛡️ НИВО 2: GLOBAL SPIKE PROTECTION ---
// МАКСИМУМ 3 заявки на всеки 60 секунди глобално!
const GLOBAL_LIMIT = 3;
const GLOBAL_TIMEFRAME = 60 * 1000; // 60 секунди
let globalSpikeQueue = [];
// POST /messages -> публично
router.post("/", 
// СТЪПКА 1: ВАЛИДАЦИЯ И САНИТАРИЗАЦИЯ
[
    body('name').isString().trim().escape().notEmpty().withMessage('Името е задължително.'),
    body('email').isEmail().normalizeEmail().notEmpty().withMessage('Невалиден имейл адрес.'),
    body('subject').isString().trim().escape().notEmpty().withMessage('Темата е задължителна.'),
    body('message').isString().trim().escape().notEmpty().withMessage('Съобщението е задължително.'),
    body('phone').optional({ checkFalsy: true }).isString().trim().escape(),
    body('company').optional({ checkFalsy: true }).isString().trim().escape(),
    body('captchaToken').isString().notEmpty(),
], async (req, res) => {
    try {
        const now = Date.now();
        // --- 🛡️ ИЗПЪЛНЕНИЕ НА GLOBAL SPIKE PROTECTION ---
        globalSpikeQueue = globalSpikeQueue.filter(time => now - time < GLOBAL_TIMEFRAME);
        if (globalSpikeQueue.length >= GLOBAL_LIMIT) {
            console.warn(`[СИГУРНОСТ] Блокиран спам/ботнет към контакти! Опашка: ${globalSpikeQueue.length}`);
            return res.status(429).json({
                message: "Системата обработва твърде много заявки. Моля, опитайте след 1 минута."
            });
        }
        globalSpikeQueue.push(now);
        // --------------------------------------------------
        // Проверка за грешки от валидацията
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни за запитване.', errors: errors.array() });
        }
        const { name, company, email, phone, subject, message, captchaToken } = req.body;
        // --- 🛡️ ИЗПЪЛНЕНИЕ НА IP COOLDOWN ---
        const ip = req.headers["x-forwarded-for"] ||
            req.socket.remoteAddress ||
            "unknown";
        const lastTime = messageCooldown.get(ip);
        const cooldown = 15 * 60 * 1000; // 15 минути
        if (lastTime && now - lastTime < cooldown) {
            const remaining = Math.ceil((cooldown - (now - lastTime)) / 60000);
            return res.status(429).json({
                message: `Може да изпращате ново запитване след ${remaining} мин.`,
            });
        }
        messageCooldown.set(ip, now);
        // --- 🛡️ ИЗПЪЛНЕНИЕ НА reCAPTCHA С ПРОВЕРКА НА SCORE ---
        const secret = process.env.RECAPTCHA_SECRET || process.env.RECAPTCHA_SECRET_KEY;
        if (!secret) {
            return res
                .status(500)
                .json({ message: "Captcha secret не е конфигуриран на сървъра" });
        }
        const params = new URLSearchParams();
        params.append('secret', secret);
        params.append('response', captchaToken);
        const captchaRes = await (0, node_fetch_1.default)(`https://www.google.com/recaptcha/api/siteverify?${params.toString()}`, { method: "POST" });
        const captchaData = (await captchaRes.json());
        // Искаме score да е над 0.5
        if (!captchaData.success || (captchaData.score !== undefined && captchaData.score < 0.5)) {
            console.warn(`[СИГУРНОСТ] Блокиран бот (Контакти) от reCAPTCHA. Score: ${captchaData.score}`);
            return res.status(400).json({ message: "Системата засече съмнителна активност (Bot)." });
        }
        // Създаване на съобщението (данните са вече санитаризирани)
        const newMessage = new Message_1.default({
            name,
            company,
            email,
            phone,
            subject,
            message,
            isRead: false,
            isArchived: false,
            archivedAt: null,
        });
        await newMessage.save();
        // Изпращаме live известие към админите
        const io = req.app.get("io");
        if (io) {
            io.emit("newMessage", newMessage);
        }
        res.status(201).json({ message: "Запитването е изпратено успешно", newMessage });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({
            message: "Грешка при изпращане на запитването",
            error: err.message,
        });
    }
});
// GET /messages (admin) - Защитено с isAdmin
router.get("/", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const msgs = await Message_1.default.find().sort({ createdAt: -1 });
        res.json(msgs);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при взимане на съобщенията", error: err });
    }
});
// GET /messages/unread-count (admin) - Защитено с isAdmin
router.get("/unread-count", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const count = await Message_1.default.countDocuments({ isRead: false });
        res.json({ count });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при броене на непрочетените", error: err });
    }
});
// PATCH /messages/:id/read - Защитено с isAdmin
router.patch("/:id/read", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const msg = await Message_1.default.findByIdAndUpdate(req.params.id, { isRead: true }, { new: true });
        if (!msg)
            return res.status(404).json({ message: "Запитването не е намерено" });
        // Live update на броя непрочетени
        const io = req.app.get("io");
        if (io) {
            const unreadCount = await Message_1.default.countDocuments({ isRead: false });
            io.emit("updateUnreadCounts", { type: "messages", count: unreadCount });
        }
        res.json({ message: "Запитването е маркирано като прочетено", msg });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при маркиране", error: err });
    }
});
// PATCH /messages/:id/archive - Защитено с isAdmin
router.patch("/:id/archive", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const msg = await Message_1.default.findById(req.params.id);
        if (!msg)
            return res.status(404).json({ message: "Запитването не е намерено" });
        if (!msg.isRead)
            return res
                .status(400)
                .json({ message: "Само прочетени съобщения могат да се архивират" });
        msg.isArchived = true;
        msg.archivedAt = new Date();
        await msg.save();
        // Live update на броя непрочетени
        const io = req.app.get("io");
        if (io) {
            const unreadCount = await Message_1.default.countDocuments({ isRead: false });
            io.emit("updateUnreadCounts", { type: "messages", count: unreadCount });
        }
        res.json({ message: "Съобщението е архивирано", msg });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при архивиране", error: err });
    }
});
// DELETE /messages/:id - Защитено с isAdmin
router.delete("/:id", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const deletedMsg = await Message_1.default.findByIdAndDelete(req.params.id);
        if (!deletedMsg)
            return res.status(404).json({ message: "Запитването не е намерено" });
        // Live update на броя непрочетени
        const io = req.app.get("io");
        if (io) {
            const unreadCount = await Message_1.default.countDocuments({ isRead: false });
            io.emit("updateUnreadCounts", { type: "messages", count: unreadCount });
        }
        res.json({ message: "Запитването е изтрито успешно" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при изтриване", error: err });
    }
});
exports.default = router;
