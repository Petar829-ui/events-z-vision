"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const express_session_1 = __importDefault(require("express-session"));
const connect_mongo_1 = __importDefault(require("connect-mongo"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const socketAuth_1 = require("./middlewares/socketAuth");
const paths_1 = require("./config/paths");
// Функция за създаване на админи
const createAdmins_1 = require("./createAdmins");
const reservations_1 = require("./payments/reservations");
// Рутове
const auth_1 = __importDefault(require("./routes/auth"));
const dashboard_1 = __importDefault(require("./routes/dashboard"));
const posts_1 = __importDefault(require("./routes/posts"));
const messages_1 = __importDefault(require("./routes/messages"));
const uploads_1 = __importDefault(require("./routes/uploads"));
const aboutMembers_1 = __importDefault(require("./routes/aboutMembers"));
const partnerships_1 = __importDefault(require("./routes/partnerships"));
const requests_1 = __importDefault(require("./routes/requests"));
const payments_1 = __importDefault(require("./routes/payments"));
const events_1 = __importDefault(require("./routes/events")); // <--- Events Logic
const transactions_1 = __importDefault(require("./routes/transactions")); // <--- Paysera Logic
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === "production";
// ВАЖНО: Ако си зад Nginx (стандартен хостинг), това е задължително,
// за да работят secure cookies и rate limiter-а правилно.
if (isProduction) {
    app.set('trust proxy', 1);
}
// Пътят на хостинга (Синхронизиран с routes/events.ts)
if (!process.env.FRONTEND_URL) {
    console.error("FATAL ERROR: FRONTEND_URL is not defined.");
    process.exit(1);
}
const frontendUrl = process.env.FRONTEND_URL;
// Additional frontend hosts are opt-in exact HTTPS origins, never wildcard patterns.
const additionalFrontendOrigins = (process.env.ADDITIONAL_FRONTEND_ORIGINS || "")
    .split(",").map(origin => origin.trim()).filter(Boolean);
if (additionalFrontendOrigins.some(origin => {
    try {
        const parsed = new URL(origin);
        return parsed.protocol !== "https:" || parsed.origin !== origin;
    }
    catch {
        return true;
    }
}))
    throw new Error("ADDITIONAL_FRONTEND_ORIGINS must contain exact HTTPS origins");
const allowedOrigins = [...new Set([frontendUrl, ...additionalFrontendOrigins])];
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        }
        else {
            // Разрешаваме requests без origin (напр. Postman или Server-to-Server callbacks)
            if (!origin)
                return callback(null, true);
            callback(new Error("Not allowed by CORS"), false);
        }
    },
    credentials: true,
};
const server = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(server, {
    cors: corsOptions,
    allowRequest: (req, callback) => callback(null, !req.headers.origin || allowedOrigins.includes(req.headers.origin)),
});
(0, socketAuth_1.requireAdminSockets)(io);
io.on("connection", (socket) => {
    console.log("Нов админ е свързан", socket.id);
});
app.set("io", io);
app.use((0, helmet_1.default)({ contentSecurityPolicy: false }));
// Лимитър само за логин
const loginLimiter = (0, express_rate_limit_1.default)({
    windowMs: 5 * 60 * 1000,
    max: 10,
    message: "Твърде много опити за вход. Моля, изчакайте 5 минути.",
    standardHeaders: true,
    legacyHeaders: false,
});
// Middleware
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true })); // За по-сигурно парсване
app.use((0, cookie_parser_1.default)());
app.use((0, cors_1.default)(corsOptions));
// Sessions
// FIX: Добавено 'as any', за да се оправи TypeScript грешката при несъвместими версии на типовете
app.use((0, express_session_1.default)({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: connect_mongo_1.default.create({
        mongoUrl: process.env.MONGO_URI || "",
        ttl: 60 * 60 * 24,
        collectionName: "sessions",
    }),
    cookie: {
        httpOnly: true,
        secure: isProduction, // Изисква HTTPS в продукция (trust proxy го осигурява)
        maxAge: 1000 * 60 * 60 * 24,
        sameSite: "lax", // Frontend and API share the canonical origin.
    },
}));
// API Routes
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", auth_1.default);
app.use("/api/dashboard", dashboard_1.default);
app.use("/api/posts", posts_1.default);
app.use("/api/messages", messages_1.default);
app.use("/api/uploads", uploads_1.default);
app.use("/api/about-members", aboutMembers_1.default);
// Match the existing request implementation before the retained legacy placeholder.
app.use("/api/partnerships/requests", requests_1.default);
app.use("/api/partnerships", partnerships_1.default);
app.use("/api/payments", payments_1.default);
// ТУК СА ВАЖНИТЕ НОВИ РУТОВЕ
app.use("/api/transactions", transactions_1.default);
app.use("/api/events", events_1.default);
// Static Files Serving (Абсолютни пътища за хостинга)
app.use("/images/blogs", express_1.default.static(path_1.default.join(paths_1.UPLOAD_ROOT_PATH, "images", "blogs")));
app.use("/images/partners", express_1.default.static(path_1.default.join(paths_1.UPLOAD_ROOT_PATH, "images", "partners")));
app.use("/images/events", express_1.default.static(path_1.default.join(paths_1.UPLOAD_ROOT_PATH, "images", "events")));
app.use("/images", express_1.default.static(path_1.default.join(paths_1.PUBLIC_ROOT_PATH, "images")));
// Preserve images shipped in the original backend's separate public directory.
app.use("/images", express_1.default.static(path_1.default.join(__dirname, "public", "images")));
// React Frontend Fallback (Production Only)
if (isProduction) {
    app.use(express_1.default.static(paths_1.FRONTEND_DIST_PATH));
    app.get(/^(?!\/api\/|\/images\/).*$/, (req, res, next) => {
        res.sendFile("index.html", { root: paths_1.FRONTEND_DIST_PATH }, (err) => {
            if (!err)
                return;
            // A separately hosted frontend has no local SPA entry point.
            const fileError = err;
            if (fileError.code === "ENOENT" || fileError.statusCode === 404)
                return next();
            next(err);
        });
    });
}
// Routes and static assets not found above are ordinary 404 responses.
app.use((req, res) => {
    res.status(404).json({ message: "Not found" });
});
// Global Error Handler
// FIX: 'err: any' е по-сигурно за съвместимост
app.use((err, req, res, next) => {
    console.error("Global Error:", err.stack || err.message);
    res.status(res.statusCode === 200 ? 500 : res.statusCode || 500)
        .json({ message: isProduction ? "Server error" : err.message });
});
// --- AUTOMATIC CLEANUP TASK ---
// ТАЗИ ЧАСТ Е КОРИГИРАНА ДА БЪДЕ ПО-СТАБИЛНА
const cleanupPendingTransactions = async () => {
    try {
        await (0, reservations_1.expirePendingReservations)(new Date(Date.now() - 20 * 60 * 1000), 'EXPIRED');
    }
    catch {
        console.error('Pending transaction cleanup failed.');
    }
};
mongoose_1.default
    .connect(process.env.MONGO_URI || "")
    .then(async () => {
    console.log("Mongo connected");
    await (0, createAdmins_1.createInitialAdmins)();
    // Стартираме сървъра
    server.listen(Number(PORT), process.env.HOST || "127.0.0.1", () => console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV} mode`));
    // Стартираме CLEANUP задачата (на всеки 10 минути)
    console.log("Starting Transaction Cleanup Job...");
    setInterval(cleanupPendingTransactions, 10 * 60 * 1000); // 10 мин
    // Първоначално пускане (за да изчисти, ако сървърът е бил спрян дълго)
    cleanupPendingTransactions();
})
    .catch(() => {
    console.error("Mongo connection failed; check the configured database and network access.");
    process.exit(1); // Allow the process manager to retry instead of leaving a non-listening process.
});
