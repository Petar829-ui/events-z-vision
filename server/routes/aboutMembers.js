"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AboutMember_1 = __importDefault(require("../models/AboutMember"));
const auth_1 = require("../middlewares/auth");
const router = (0, express_1.Router)();
// Взимаме всички членове
router.get("/", async (req, res) => {
    try {
        const members = await AboutMember_1.default.find();
        res.json(members);
    }
    catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});
// Редактираме description на конкретен член
router.patch("/:id", auth_1.authMiddleware, async (req, res) => {
    const { id } = req.params;
    const { description } = req.body;
    try {
        const member = await AboutMember_1.default.findById(id);
        if (!member)
            return res.status(404).json({ message: "Членът не е намерен" });
        // Проверка дали админът има право
        if (!member.allowedAdmins.includes(req.user.username)) {
            return res.status(403).json({ message: "Нямате достъп за редакция" });
        }
        member.description = description;
        await member.save();
        res.json(member);
    }
    catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});
exports.default = router;
