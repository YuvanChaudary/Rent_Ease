import { Router } from "express";
import { registerUser, loginUser, getUserProfile } from "../controllers/authController.ts";
import { protect } from "../middleware/authMiddleware.ts";

const router = Router();

// POST /api/auth/register
router.post("/register", registerUser);

// POST /api/auth/login
router.post("/login", loginUser);

// GET /api/auth/profile
router.get("/profile", protect as any, getUserProfile as any);

export default router;
