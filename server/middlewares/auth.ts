// ./middlewares/auth.ts
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Използваме 'any' за cookies, за да избегнем конфликт с вградения Request
// и да приемем типа, добавен от cookie-parser.
interface AuthRequest extends Request {
    user?: jwt.JwtPayload;
    // 'cookies: any' е най-простият начин да кажем на TS: "Знам какво правя,
    // този обект се добавя от външен middleware (cookie-parser)".
    cookies: any; 
}

export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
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
        
        const decoded = jwt.verify(token, secret, { algorithms: ['HS256'] }) as jwt.JwtPayload;
        if (typeof decoded.id !== "string" || typeof decoded.username !== "string" ||
            typeof decoded.isAdmin !== "boolean") {
            return res.status(401).json({ message: "Невалиден токен за достъп." });
        }
        
        req.user = decoded; 
        next();
    } catch (err: any) {
        let message = "Невалиден токен";
        if (err.name === "TokenExpiredError") {
            message = "Сесията Ви е изтекла. Моля, влезте отново.";
        }
        return res.status(401).json({ message });
    }
};
