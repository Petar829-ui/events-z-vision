"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const User_1 = __importDefault(require("../models/User")); // ТРЯБВА ДА Е ИМПОРТИРАН
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const auth_1 = require("../middlewares/auth");
const svg_captcha_1 = __importDefault(require("svg-captcha"));
const expressValidator = require('express-validator');
const body = expressValidator.body;
const validationResult = expressValidator.validationResult;
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || "";
// Captcha route - Returns SVG data AND a signed token with the captcha text
router.get("/captcha", (req, res) => {
    if (!JWT_SECRET) {
        console.error("FATAL ERROR: JWT_SECRET environment variable is not configured correctly or is empty!");
        return res.status(500).json({ message: "Грешка в конфигурацията на сървъра." });
    }
    try {
        const captcha = svg_captcha_1.default.create({
            size: 5,
            noise: 3,
            color: true,
            background: "#ccf2ff",
        });
        const captchaToken = jsonwebtoken_1.default.sign({ text: captcha.text.toLowerCase() }, JWT_SECRET, { expiresIn: '10m' });
        return res.status(200).json({
            svg: captcha.data,
            token: captchaToken,
        });
    }
    catch (error) {
        console.error("Error generating or signing CAPTCHA:", error.message, error);
        return res.status(500).json({ message: "Грешка при генериране на CAPTCHA. Проверете лог файла на сървъра за подробности." });
    }
});
// Login route - Validates token instead of session
router.post("/login", [
    body('username').isString().trim().escape().withMessage('Невалидно потребителско име.'),
    body('password').isString().withMessage('Невалидна парола.'),
    body('captchaInput').isString().withMessage('Невалиден CAPTCHA код.'),
    body('captchaToken').isString().withMessage('Липсва CAPTCHA токен.'),
], async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: "Невалидни данни за вход" });
    }
    const { username, password, captchaInput, captchaToken } = req.body;
    try {
        let captchaTextFromToken = "";
        try {
            const decoded = jsonwebtoken_1.default.verify(captchaToken, JWT_SECRET, { algorithms: ["HS256"] });
            captchaTextFromToken = decoded.text;
            if (!captchaTextFromToken) {
                throw new Error("Token text is empty.");
            }
        }
        catch (jwtError) {
            console.error("CAPTCHA Token Error:", jwtError);
            return res.status(400).json({ message: "Невалиден или изтекъл CAPTCHA токен. Моля, презаредете." });
        }
        if (!captchaInput ||
            captchaInput.toLowerCase() !== captchaTextFromToken.toLowerCase()) {
            return res.status(400).json({ message: "Невалиден CAPTCHA код" });
        }
        // ⭐ СТЪПКА 1: Взимаме потребителя САМО с паролата за сравнение (това работи)
        const userWithPassword = await User_1.default.findOne({ username }).select('+password');
        if (!userWithPassword) {
            return res.status(401).json({ message: "Невалидни данни за вход" });
        }
        const isMatch = await bcrypt_1.default.compare(password, userWithPassword.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Невалидни данни за вход" });
        }
        // ⭐ СТЪПКА 2: Взимаме потребителя БЕЗ паролата, но с fullName за отговор
        const user = await User_1.default.findById(userWithPassword._id).select('username isAdmin fullName');
        if (!user) {
            console.error("Login successful but failed to retrieve user data for response.");
            return res.status(500).json({ message: "Вътрешна сървърна грешка при зареждане на профила." });
        }
        if (!JWT_SECRET) {
            console.error("JWT_SECRET is not available for main token!");
            return res.status(500).json({ message: "Вътрешна сървърна грешка при аутентикация." });
        }
        const token = jsonwebtoken_1.default.sign({
            id: user._id,
            username: user.username,
            isAdmin: user.isAdmin,
        }, JWT_SECRET, { expiresIn: "1h", algorithm: 'HS256' });
        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                isAdmin: user.isAdmin,
                // ⭐ ВРЪЩАМЕ fullName
                fullName: user.fullName,
            },
        });
    }
    catch (err) {
        console.error("Login server error:", err);
        res.status(500).json({ message: "Сървърна грешка" });
    }
});
// АКТУАЛИЗИРАН: Взима пълната информация от базата данни
router.get("/me", auth_1.authMiddleware, async (req, res) => {
    try {
        // ID-то на потребителя се взима от декодирания токен
        const userId = req.user.id;
        // ⭐ Търсим потребителя в DB, за да вземем актуалните данни, включително fullName
        const user = await User_1.default.findById(userId).select('username isAdmin fullName');
        if (!user) {
            return res.status(404).json({ message: 'Потребителят не е намерен.' });
        }
        res.json({
            message: "OK",
            user: {
                id: user._id,
                username: user.username,
                isAdmin: user.isAdmin,
                // ⭐ ВРЪЩАМЕ fullName ОТ БАЗАТА ДАННИ!
                fullName: user.fullName,
            },
        });
    }
    catch (err) {
        console.error("Error in /auth/me:", err);
        res.status(500).json({ message: "Сървърна грешка при зареждане на профила." });
    }
});
exports.default = router;
