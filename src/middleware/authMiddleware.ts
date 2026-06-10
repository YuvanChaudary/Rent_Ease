import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/User.ts";

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: "user" | "admin";
  };
}

const JWT_SECRET = process.env.JWT_SECRET || "rentease_super_secure_jwt_secret_token_change_in_production";

export async function protect(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  let token: string | undefined;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    res.status(401).json({ message: "Not authorized, authorization token is missing value" });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: string; email: string; role: "user" | "admin" };
    
    // Check if user exists and is not blocked
    const user = await UserModel.findById(decoded.id);
    if (!user) {
      res.status(401).json({ message: "Not authorized, associated user not found" });
      return;
    }

    if (user.isBlocked) {
      res.status(403).json({ message: "This account has been blocked by system administrators" });
      return;
    }

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role || user.role,
    };
    next();
  } catch (error) {
    console.error("Token authentication verification failure", error);
    res.status(401).json({ message: "Not authorized, invalid token" });
  }
}

export function adminOnly(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Forbidden, administrator privileges required" });
  }
}
