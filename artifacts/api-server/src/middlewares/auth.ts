import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../routes/auth";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  const userId = verifyToken(authHeader.slice(7));
  if (!userId) return res.status(401).json({ error: "Invalid token" });
  (req as any).userId = userId;
  next();
}
