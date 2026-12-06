import { Router, Request, Response } from "express";
import AboutMember from "../models/AboutMember";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

// Взимаме всички членове
router.get("/", async (req: Request, res: Response) => {
  try {
    const members = await AboutMember.find();
    res.json(members);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// Редактираме description на конкретен член
router.patch("/:id", authMiddleware, async (req: any, res) => {
  const { id } = req.params;
  const { description } = req.body;

  try {
    const member = await AboutMember.findById(id);
    if (!member) return res.status(404).json({ message: "Членът не е намерен" });

    // Проверка дали админът има право
    if (!member.allowedAdmins.includes(req.user.username)) {
      return res.status(403).json({ message: "Нямате достъп за редакция" });
    }

    member.description = description;
    await member.save();

    res.json(member);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

export default router;