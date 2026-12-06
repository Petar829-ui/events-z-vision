"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const authMiddleware = (req, res, next) => {
    try {
        // 1) Взимаме токена от cookies или Authorization header
        const cookieToken = req.cookies?.token; // Сега req.cookies не дава грешка
        const headerToken = req.header("Authorization")?.replace("Bearer ", "");
        const token = cookieToken || headerToken;
        if (!token) {
            return res.status(401).json({ message: "Липсва токен за достъп. Моля, влезте в системата." });
        }
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            console.error("JWT_SECRET environment variable is not configured!");
            return res.status(500).json({ message: "Вътрешна сървърна грешка при аутентикация." });
        }
        const decoded = jsonwebtoken_1.default.verify(token, secret, { algorithms: ['HS256'] });
        if (typeof decoded.id !== "string" || typeof decoded.username !== "string" ||
            typeof decoded.isAdmin !== "boolean") {
            return res.status(401).json({ message: "Невалиден токен за достъп." });
        }
        req.user = decoded;
        next();
    }
    catch (err) {
        let message = "Невалиден токен";
        if (err.name === "TokenExpiredError") {
            message = "Сесията Ви е изтекла. Моля, влезте отново.";
        }
        return res.status(401).json({ message });
    }
};
exports.authMiddleware = authMiddleware;
