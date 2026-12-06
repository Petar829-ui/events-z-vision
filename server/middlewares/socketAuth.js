"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdminSockets = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const User_1 = __importDefault(require("../models/User"));
// Reuse existing admin identities and JWTs for private notifications.
const requireAdminSockets = (io) => {
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            const secret = process.env.JWT_SECRET;
            if (typeof token !== "string" || !secret)
                throw new Error("Missing credentials");
            const claims = jsonwebtoken_1.default.verify(token, secret, { algorithms: ["HS256"] });
            if (typeof claims === "string" || !claims.isAdmin || typeof claims.id !== "string" ||
                typeof claims.exp !== "number")
                throw new Error("Invalid admin identity");
            const user = await User_1.default.findById(claims.id).select("isAdmin");
            if (!user?.isAdmin)
                throw new Error("Admin access required");
            socket.data.expiresAt = claims.exp * 1000;
            next();
        }
        catch {
            next(new Error("Admin authentication required"));
        }
    });
    io.on("connection", socket => {
        const timer = setTimeout(() => socket.disconnect(true), Math.max(0, socket.data.expiresAt - Date.now()));
        timer.unref();
        socket.on("disconnect", () => clearTimeout(timer));
    });
};
exports.requireAdminSockets = requireAdminSockets;
