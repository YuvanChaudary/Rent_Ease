import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserModel } from "../models/User.ts";
import { AuthenticatedRequest } from "../middleware/authMiddleware.ts";

const JWT_SECRET = process.env.JWT_SECRET || "rentease_super_secure_jwt_secret_token_change_in_production";

function generateToken(userId: string, email: string, role: string) {
  return jwt.sign({ id: userId, email, role }, JWT_SECRET, { expiresIn: "30d" });
}

export async function registerUser(req: Request, res: Response) {
  const { name, email, password, phone, address, role } = req.body;

  if (!name || !email || !password || !phone) {
    res.status(400).json({ message: "Please provide all required registration fields (name, email, password, phone)" });
    return;
  }

  try {
    const userExists = await UserModel.findOne({ email });
    if (userExists) {
      res.status(400).json({ message: "An account has already been registered with this email address" });
      return;
    }

    // Hash user password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Bootstrap an default Admin user if email corresponds to runtime admin standard
    // Or if role is explicitly specified (for demonstration development sandbox)
    const finalRole = (role === "admin" || email.toLowerCase() === "admin@rentease.com") ? "admin" : "user";

    const user = await UserModel.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      phone,
      address: address || "",
      role: finalRole,
      isBlocked: false,
    });

    const token = generateToken(user.id || user._id, user.email, user.role);

    res.status(201).json({
      token,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (err: any) {
    console.error("User registration error", err);
    res.status(500).json({ message: "Server error during registration", error: err.message });
  }
}

export async function loginUser(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ message: "Please provide email and password" });
    return;
  }

  try {
    const user = await UserModel.findOne({ email });
    if (!user) {
      res.status(400).json({ message: "Invalid email or password credentials" });
      return;
    }

    if (user.isBlocked) {
      res.status(403).json({ message: "This account is blocked" });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ message: "Invalid email or password credentials" });
      return;
    }

    const token = generateToken(user.id || user._id, user.email, user.role);

    res.json({
      token,
      user: {
        id: user.id || user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
      },
    });
  } catch (err: any) {
    console.error("Login verification error", err);
    res.status(500).json({ message: "Server error during logging in", error: err.message });
  }
}

export async function getUserProfile(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      res.status(401).json({ message: "Not authorized" });
      return;
    }

    const user = await UserModel.findById(req.user.id);
    if (!user) {
      res.status(404).json({ message: "User profile not found" });
      return;
    }

    res.json({
      id: user.id || user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      role: user.role,
    });
  } catch (err: any) {
    res.status(500).json({ message: "Server error fetching user profile", error: err.message });
  }
}
