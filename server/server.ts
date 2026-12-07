import express, { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import cors from "cors";
import path from "path";
import { createServer } from "http";
import { Server } from "socket.io";
import session from "express-session";
import MongoStore from "connect-mongo";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { requireAdminSockets } from "./middlewares/socketAuth";
import { PUBLIC_ROOT_PATH, UPLOAD_ROOT_PATH, FRONTEND_DIST_PATH } from "./config/paths";

// Функция за създаване на админи
import { createInitialAdmins } from "./createAdmins";

// Модели за Cleanup логиката
import Transaction from "./models/Transaction";
import { expirePendingReservations } from "./payments/reservations";
import Event from "./models/Event";

// Рутове
import authRoutes from "./routes/auth";
import dashboardRoutes from "./routes/dashboard";
import postsRoutes from "./routes/posts";
import messagesRoutes from "./routes/messages";
import uploadRouter from "./routes/uploads";
import aboutMembersRouter from "./routes/aboutMembers";
import partnershipsRoutes from "./routes/partnerships";
import requestsRoutes from "./routes/requests";
import paymentsRoutes from "./routes/payments";
import eventsRoutes from "./routes/events";         // <--- Events Logic
import transactionsRoutes from "./routes/transactions"; // <--- Paysera Logic

dotenv.config();

const app = express();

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
    } catch { return true; }
})) throw new Error("ADDITIONAL_FRONTEND_ORIGINS must contain exact HTTPS origins");
const allowedOrigins = [...new Set([frontendUrl, ...additionalFrontendOrigins])];
const corsOptions = {
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            // Разрешаваме requests без origin (напр. Postman или Server-to-Server callbacks)
            if (!origin) return callback(null, true);
            callback(new Error("Not allowed by CORS"), false);
        }
    },
    credentials: true,
};

const server = createServer(app);
const io = new Server(server, {
    cors: corsOptions,
    allowRequest: (req, callback) => callback(null, !req.headers.origin || allowedOrigins.includes(req.headers.origin)),
});
requireAdminSockets(io);

io.on("connection", (socket) => {
    console.log("Нов админ е свързан", socket.id);
});

app.set("io", io);

app.use(helmet({ contentSecurityPolicy: false }));

// Лимитър само за логин
const loginLimiter = rateLimit({
    windowMs: 5 * 60 * 1000,
    max: 10,
    message: "Твърде много опити за вход. Моля, изчакайте 5 минути.",
    standardHeaders: true,
    legacyHeaders: false,
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // За по-сигурно парсване
app.use(cookieParser());
app.use(cors(corsOptions)); 

// Sessions
// FIX: Добавено 'as any', за да се оправи TypeScript грешката при несъвместими версии на типовете
app.use(
    session({
        secret: process.env.SESSION_SECRET!,
        resave: false,
        saveUninitialized: false,
        store: MongoStore.create({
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
    }) as any 
);

// API Routes
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/uploads", uploadRouter);
app.use("/api/about-members", aboutMembersRouter);
// Match the existing request implementation before the retained legacy placeholder.
app.use("/api/partnerships/requests", requestsRoutes);
app.use("/api/partnerships", partnershipsRoutes);
app.use("/api/payments", paymentsRoutes);
// ТУК СА ВАЖНИТЕ НОВИ РУТОВЕ
app.use("/api/transactions", transactionsRoutes); 
app.use("/api/events", eventsRoutes);

// Static Files Serving (Абсолютни пътища за хостинга)
app.use("/images/blogs", express.static(path.join(UPLOAD_ROOT_PATH, "images", "blogs")));
app.use("/images/partners", express.static(path.join(UPLOAD_ROOT_PATH, "images", "partners")));
app.use("/images/events", express.static(path.join(UPLOAD_ROOT_PATH, "images", "events")));
app.use("/images", express.static(path.join(PUBLIC_ROOT_PATH, "images")));
// Preserve images shipped in the original backend's separate public directory.
app.use("/images", express.static(path.join(__dirname, "public", "images")));

// React Frontend Fallback (Production Only)
if (isProduction) {
    app.use(express.static(FRONTEND_DIST_PATH));
    app.get(/^(?!\/api\/|\/images\/).*$/, (req, res, next) => {
        res.sendFile("index.html", { root: FRONTEND_DIST_PATH }, (err) => {
            if (!err) return;
            // A separately hosted frontend has no local SPA entry point.
            const fileError = err as NodeJS.ErrnoException & { statusCode?: number };
            if (fileError.code === "ENOENT" || fileError.statusCode === 404) return next();
            next(err);
        });
    });
}

// Routes and static assets not found above are ordinary 404 responses.
app.use((req: Request, res: Response) => {
    res.status(404).json({ message: "Not found" });
});

// Global Error Handler
// FIX: 'err: any' е по-сигурно за съвместимост
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error("Global Error:", err.stack || err.message);
    res.status(res.statusCode === 200 ? 500 : res.statusCode || 500)
       .json({ message: isProduction ? "Server error" : err.message });
});

// --- AUTOMATIC CLEANUP TASK ---
// ТАЗИ ЧАСТ Е КОРИГИРАНА ДА БЪДЕ ПО-СТАБИЛНА
const cleanupPendingTransactions = async () => {
    try {
        await expirePendingReservations(new Date(Date.now() - 20 * 60 * 1000), 'EXPIRED');
    } catch {
        console.error('Pending transaction cleanup failed.');
    }
};

mongoose
    .connect(process.env.MONGO_URI || "")
    .then(async () => {
        console.log("Mongo connected");
        await createInitialAdmins();
        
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
