import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface TokenData {
  userId: number;
  role: string;
}
declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}
export const authOnly = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({message: "Please login first"});
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT secret is not configured"});
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    ) as TokenData;

    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token"});
  }
};
export const adminOnly = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({
        message: "Please login first"
      });
    }
    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "JWT secret is not configured"});
    }
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    ) as TokenData;
    if (decoded.role !== "admin") {
      return res.status(403).json({ message: "Only administrators can manage the menu"});
    }
    next();
  } catch (error) {
    return res.status(401).json({message: "Invalid or expired token"});
  }
};