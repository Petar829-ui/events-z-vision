"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdmin = void 0;
const auth_1 = require("./auth");
exports.isAdmin = [
    auth_1.authMiddleware,
    (req, res, next) => {
        if (!req.user?.isAdmin) {
            return res.status(403).json({ message: "Нямате права за достъп до тази секция" });
        }
        next();
    },
];
