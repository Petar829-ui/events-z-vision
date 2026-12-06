import { Request, Response, NextFunction } from "express";
import { authMiddleware } from "./auth";

interface AuthRequest extends Request {
  user?: any;
}

export const isAdmin = [
  authMiddleware,
  (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user?.isAdmin) {
      return res.status(403).json({ message: "Нямате права за достъп до тази секция" });
    }
    next();
  },
];