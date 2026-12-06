// server/routes/requests.ts
import { Router, Request, Response } from "express";
import RequestModel, { IRequest } from "../models/Request";
import { isAdmin } from "../middlewares/isAdmin";

// Добавяме express-validator за валидация/санитаризация
const expressValidator = require('express-validator');
const body = expressValidator.body;
const validationResult = expressValidator.validationResult;

const router = Router();

// --- 🛡️ НИВО 1: ANTI-SPAM ЗА ЕДИНИЧНО IP ---
const messageCooldown = new Map<string, number>(); // ip -> timestamp

// Почистване на паметта (Memory Leak Prevention) на всеки 1 час
setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamp] of messageCooldown.entries()) {
        if (now - timestamp > 15 * 60 * 1000) {
            messageCooldown.delete(ip);
        }
    }
}, 60 * 60 * 1000); 


// --- 🛡️ НИВО 2: GLOBAL SPIKE PROTECTION (ЕКСТРЕМНА НАСТРОЙКА) ---
// 🔥 ПРОМЯНА: Позволяваме МАКСИМУМ 3 заявки на всеки 60 секунди глобално!
const GLOBAL_LIMIT = 3; 
const GLOBAL_TIMEFRAME = 60 * 1000; // 60 секунди
let globalSpikeQueue: number[] = []; 


// GET /partnerships/requests - всички заявки за админ панела (Защитено с isAdmin)
router.get("/", isAdmin, async (req: Request, res: Response) => {
    try {
        const requests = await RequestModel.find().sort({ createdAt: -1 });

        const safeRequests = requests.map(r => ({
            _id: r._id,
            companyName: r.companyName,
            email: r.email,
            phone: r.phone,
            serviceType: r.serviceType,
            description: r.description,
            isRead: r.isRead ?? false,
            isArchived: r.isArchived ?? false,
            createdAt: r.createdAt,
            archivedAt: r.archivedAt ?? null,
        }));

        res.json(safeRequests);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при зареждане на заявките." });
    }
});

// GET /partnerships/requests/unread-count - брой непрочетени заявки (Защитено с isAdmin)
router.get("/unread-count", isAdmin, async (req: Request, res: Response) => {
    try {
        const count = await RequestModel.countDocuments({ isRead: false, isArchived: false });
        res.json({ count });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при броене на непрочетени заявки", error: err });
    }
});

// POST /partnerships/requests - създаване на нова заявка (форма)
router.post("/", 
    // СТЪПКА 1: ВАЛИДАЦИЯ И САНИТАРИЗАЦИЯ
    [
        body('companyName').isString().trim().escape().notEmpty().withMessage('Името на компанията е задължително.'),
        body('email').isEmail().normalizeEmail().notEmpty().withMessage('Невалиден имейл адрес.'),
        body('phone').isString().trim().escape().notEmpty().withMessage('Телефонът е задължителен.'),
        body('serviceType').isString().trim().escape().notEmpty().withMessage('Типът услуга е задължителен.'),
        body('description').isString().trim().escape().notEmpty().withMessage('Описанието е задължително.'),
        body('captchaToken').isString().notEmpty(),
    ],
    async (req: Request, res: Response) => {
    try {
        const now = Date.now();

        // --- 🛡️ ИЗПЪЛНЕНИЕ НА GLOBAL SPIKE PROTECTION ---
        globalSpikeQueue = globalSpikeQueue.filter(time => now - time < GLOBAL_TIMEFRAME);
        
        if (globalSpikeQueue.length >= GLOBAL_LIMIT) {
            console.warn(`[СИГУРНОСТ] Блокирана възможна Botnet атака! Опашка: ${globalSpikeQueue.length}`);
            return res.status(429).json({ 
                message: "Системата обработва твърде много заявки. Моля, опитайте след 1 минута." 
            });
        }
        globalSpikeQueue.push(now);
        // ------------------------------------------------------------------

        // Проверка за грешки от валидацията
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: 'Невалидни данни за заявката.', errors: errors.array() });
        }
        
        const { companyName, email, phone, serviceType, description, captchaToken } = req.body;

        // --- 🛡️ ИЗПЪЛНЕНИЕ НА IP COOLDOWN ---
        const ip =
            (req.headers["x-forwarded-for"] as string) ||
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

        const captchaRes = await fetch(
            `https://www.google.com/recaptcha/api/siteverify?${params.toString()}`,
            { method: "POST" }
        );
        const captchaData = (await captchaRes.json()) as { success: boolean; score?: number };

        // Искаме score да е над 0.5 (демек да е истински човек)
        // Ботовете обикновено вадят score между 0.1 и 0.3.
        if (!captchaData.success || (captchaData.score !== undefined && captchaData.score < 0.5)) {
            console.warn(`[СИГУРНОСТ] Блокиран бот от reCAPTCHA. Score: ${captchaData.score}`);
            return res.status(400).json({ message: "Системата засече съмнителна активност (Bot)." });
        }

        // Данните са вече санитаризирани
        const newRequest: IRequest = new RequestModel({
            companyName,
            email,
            phone,
            serviceType,
            description,
            isRead: false,
            isArchived: false,
            archivedAt: null,
        });

        await newRequest.save();

        // Изпращаме live известие към админите
        const io = req.app.get("io");
        if (io) {
            io.emit("newRequest", newRequest);
        }

        res.status(201).json({ message: "Заявката е изпратена успешно.", newRequest });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при изпращане на заявката." });
    }
});

// PATCH /partnerships/requests/:id/read - маркиране като прочетено (Защитено с isAdmin)
router.patch("/:id/read", isAdmin, async (req: Request, res: Response) => {
    try {
        const reqItem = await RequestModel.findByIdAndUpdate(
            req.params.id,
            { isRead: true },
            { new: true }
        );
        if (!reqItem) return res.status(404).json({ message: "Заявката не е намерена" });

        const io = req.app.get("io");
        if (io) {
            const unreadCount = await RequestModel.countDocuments({ isRead: false, isArchived: false });
            io.emit("updateUnreadCounts", { type: "requests", count: unreadCount });
        }

        res.json({ message: "Заявката е маркирана като прочетена", reqItem });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при маркиране на заявката" });
    }
});

// PATCH /partnerships/requests/:id/archive - изпращане в архив (Защитено с isAdmin)
router.patch("/:id/archive", isAdmin, async (req: Request, res: Response) => {
    try {
        const reqItem = await RequestModel.findById(req.params.id);
        if (!reqItem) return res.status(404).json({ message: "Заявката не е намерена" });
        if (!reqItem.isRead)
            return res.status(400).json({ message: "Само прочетени заявки могат да се архивират" });

        reqItem.isArchived = true;
        reqItem.archivedAt = new Date();
        await reqItem.save();

        const io = req.app.get("io");
        if (io) {
            const unreadCount = await RequestModel.countDocuments({ isRead: false, isArchived: false });
            io.emit("updateUnreadCounts", { type: "requests", count: unreadCount });
        }

        res.json({ message: "Заявката е изпратена в архив", reqItem });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при архивиране на заявката" });
    }
});

// DELETE /partnerships/requests/:id - изтриване на заявка (Защитено с isAdmin)
router.delete("/:id", isAdmin, async (req: Request, res: Response) => {
    try {
        const deleted = await RequestModel.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: "Заявката не е намерена" });

        const io = req.app.get("io");
        if (io) {
            const unreadCount = await RequestModel.countDocuments({ isRead: false, isArchived: false });
            io.emit("updateUnreadCounts", { type: "requests", count: unreadCount });
        }

        res.json({ message: "Заявката е изтрита успешно" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Грешка при изтриване на заявката" });
    }
});

export default router;