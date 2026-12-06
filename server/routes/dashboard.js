"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const isAdmin_1 = require("../middlewares/isAdmin");
const Post_1 = __importDefault(require("../models/Post"));
const Message_1 = __importDefault(require("../models/Message"));
const router = express_1.default.Router();
// ==========================================================
// Централизиран мап на Авторите от .env
// ==========================================================
// Четем променливите на средата при стартиране
const INIT_USERNAMES_STRING = process.env.INITIAL_ADMIN_USERNAMES || "";
const INIT_FULLNAMES_STRING = process.env.INITIAL_ADMIN_FULLNAMES || "";
let AUTHOR_MAP = {};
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
    AUTHOR_MAP = usernames.reduce((acc, username, index) => {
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
router.get("/authors", isAdmin_1.isAdmin, (req, res) => {
    try {
        // Връщаме мапа, генериран от .env
        res.json(AUTHOR_MAP);
    }
    catch (err) {
        console.error("Error loading constant author map:", err);
        res.status(500).json({ message: "Грешка при зареждане на списъка с автори." });
    }
});
// ==========================================================
// /dashboard/ -> basic stats
// ==========================================================
router.get("/", isAdmin_1.isAdmin, async (req, res) => {
    try {
        const authReq = req;
        const postsCount = await Post_1.default.countDocuments();
        const messagesCount = await Message_1.default.countDocuments();
        const unreadMessages = await Message_1.default.countDocuments({ isRead: false });
        res.json({ postsCount, messagesCount, unreadMessages });
    }
    catch (err) {
        res.status(500).json({ message: "Грешка при зареждане на данните" });
    }
});
exports.default = router;
