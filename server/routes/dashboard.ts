import express, { Request, Response } from "express";
import { isAdmin } from "../middlewares/isAdmin";
import Post from "../models/Post";
import Message from "../models/Message";

interface AuthRequest extends Request {
    user?: any;
}

const router = express.Router();

// ==========================================================
// Централизиран мап на Авторите от .env
// ==========================================================

// Четем променливите на средата при стартиране
const INIT_USERNAMES_STRING = process.env.INITIAL_ADMIN_USERNAMES || "";
const INIT_FULLNAMES_STRING = process.env.INITIAL_ADMIN_FULLNAMES || "";
let AUTHOR_MAP: Record<string, string> = {};

/**
 * Генерира мапа (username -> fullName) еднократно при стартиране на сървъра
 */
const initializeAuthorMap = () => {
    const usernames = INIT_USERNAMES_STRING.split(',').map(s => s.trim());
    const fullNames = INIT_FULLNAMES_STRING.split(',').map(s => s.trim());

    if (usernames.length !== fullNames.length) {
        console.warn("WARNING: Mismatch in lengths of INITIAL_ADMIN_USERNAMES and INITIAL_ADMIN_FULLNAMES. Author map may be incomplete.");
    }
    
    // Запълва мапа
    AUTHOR_MAP = usernames.reduce((acc: Record<string, string>, username, index) => {
        const fullName = fullNames[index];
        if (username && fullName) {
            acc[username] = fullName;
        }
        return acc;
    }, {});
    console.log("Author Map Initialized in dashboard route.");
};

initializeAuthorMap(); // Изпълнява се при първия импорт/стартиране на рутата

// ==========================================================
// Връщаме константния мап на авторите
// GET /dashboard/authors
// ==========================================================
router.get("/authors", isAdmin, (req: Request, res: Response) => {
    try {
        // Връщаме мапа, генериран от .env
        res.json(AUTHOR_MAP); 
    } catch (err) {
        console.error("Error loading constant author map:", err);
        res.status(500).json({ message: "Грешка при зареждане на списъка с автори." });
    }
});


// ==========================================================
// /dashboard/ -> basic stats
// ==========================================================
router.get("/", isAdmin, async (req: Request, res: Response) => {
    try {
        const authReq = req as AuthRequest;

        const postsCount: number = await Post.countDocuments();
        const messagesCount: number = await Message.countDocuments();
        const unreadMessages: number = await Message.countDocuments({ isRead: false });

        res.json({ postsCount, messagesCount, unreadMessages });
    } catch (err) {
        res.status(500).json({ message: "Грешка при зареждане на данните" });
    }
});

export default router;