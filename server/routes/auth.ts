import { Router, Request, Response, NextFunction } from "express";
import User from "../models/User"; // ТРЯБВА ДА Е ИМПОРТИРАН
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { authMiddleware } from "../middlewares/auth";
import svgCaptcha from "svg-captcha";

const expressValidator = require('express-validator');
const body = expressValidator.body;
const validationResult = expressValidator.validationResult;

const router = Router();

const JWT_SECRET = process.env.JWT_SECRET || "";

// Captcha route - Returns SVG data AND a signed token with the captcha text
router.get("/captcha", (req: Request, res: Response) => {

    if (!JWT_SECRET) {
        console.error("FATAL ERROR: JWT_SECRET environment variable is not configured correctly or is empty!");
        return res.status(500).json({ message: "Грешка в конфигурацията на сървъра." });
    }
    
    try {
        const captcha = svgCaptcha.create({
            size: 5, 
            noise: 3, 
            color: true,
            background: "#ccf2ff",
        });

        const captchaToken = jwt.sign({ text: captcha.text.toLowerCase() }, JWT_SECRET, { expiresIn: '10m' });

        return res.status(200).json({
            svg: captcha.data,
            token: captchaToken, 
        });
    } catch(error) {
        console.error("Error generating or signing CAPTCHA:", (error as Error).message, error);
        return res.status(500).json({ message: "Грешка при генериране на CAPTCHA. Проверете лог файла на сървъра за подробности." });
    }
});

// Login route - Validates token instead of session
router.post("/login", 
    [
        body('username').isString().trim().escape().withMessage('Невалидно потребителско име.'),
        body('password').isString().withMessage('Невалидна парола.'),
        body('captchaInput').isString().withMessage('Невалиден CAPTCHA код.'),
        body('captchaToken').isString().withMessage('Липсва CAPTCHA токен.'), 
    ],
    async (req: Request, res: Response) => {
    const errors = validationResult(req); 
    
    if (!errors.isEmpty()) {
        return res.status(400).json({ message: "Невалидни данни за вход" });
    }

    const { username, password, captchaInput, captchaToken } = req.body;

    try {
        let captchaTextFromToken = "";

        try {
            const decoded: any = jwt.verify(captchaToken, JWT_SECRET, { algorithms: ["HS256"] });
            captchaTextFromToken = decoded.text;

            if (!captchaTextFromToken) {
                throw new Error("Token text is empty.");
            }

        } catch (jwtError) {
            console.error("CAPTCHA Token Error:", jwtError);
            return res.status(400).json({ message: "Невалиден или изтекъл CAPTCHA токен. Моля, презаредете." });
        }

        if (
            !captchaInput ||
            captchaInput.toLowerCase() !== captchaTextFromToken.toLowerCase()
        ) {
            return res.status(400).json({ message: "Невалиден CAPTCHA код" });
        }
        
        // ⭐ СТЪПКА 1: Взимаме потребителя САМО с паролата за сравнение (това работи)
        const userWithPassword = await User.findOne({ username }).select('+password');

        if (!userWithPassword) {
            return res.status(401).json({ message: "Невалидни данни за вход" });
        }

        const isMatch = await bcrypt.compare(password, userWithPassword.password);
        if (!isMatch) {
            return res.status(401).json({ message: "Невалидни данни за вход" });
        } 
        
        // ⭐ СТЪПКА 2: Взимаме потребителя БЕЗ паролата, но с fullName за отговор
        const user = await User.findById(userWithPassword._id).select('username isAdmin fullName');
        
        if (!user) {
            console.error("Login successful but failed to retrieve user data for response.");
            return res.status(500).json({ message: "Вътрешна сървърна грешка при зареждане на профила." });
        }
        
        if (!JWT_SECRET) {
            console.error("JWT_SECRET is not available for main token!");
            return res.status(500).json({ message: "Вътрешна сървърна грешка при аутентикация." });
        }

        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                isAdmin: (user as any).isAdmin,
            },
            JWT_SECRET, 
            { expiresIn: "1h", algorithm: 'HS256' } 
        );

        res.json({
            token,
            user: {
                id: user._id,
                username: user.username,
                isAdmin: (user as any).isAdmin,
                // ⭐ ВРЪЩАМЕ fullName
                fullName: (user as any).fullName, 
            },
        });
    } catch (err: any) {
        console.error("Login server error:", err); 
        res.status(500).json({ message: "Сървърна грешка" });
    }
});

// АКТУАЛИЗИРАН: Взима пълната информация от базата данни
router.get("/me", authMiddleware, async (req: any, res: any) => { 
    try {
        // ID-то на потребителя се взима от декодирания токен
        const userId = req.user.id; 
        
        // ⭐ Търсим потребителя в DB, за да вземем актуалните данни, включително fullName
        const user = await User.findById(userId).select('username isAdmin fullName'); 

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
                fullName: (user as any).fullName, 
            },
        });
    } catch (err) {
        console.error("Error in /auth/me:", err);
        res.status(500).json({ message: "Сървърна грешка при зареждане на профила." });
    }
});

export default router;