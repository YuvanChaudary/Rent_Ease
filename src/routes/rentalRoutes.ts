import { Router } from "express";
import { createRentalOrder, getUserRentals, getAllRentals, updateRentalState } from "../controllers/rentalController.ts";
import { protect, adminOnly } from "../middleware/authMiddleware.ts";

const router = Router();

// Secure all rental APIs
router.use(protect as any);

// POST /api/rentals (checkout)
router.post("/", createRentalOrder as any);

// GET /api/rentals/user (user's specific active & history)
router.get("/user", getUserRentals as any);

// GET /api/rentals (admin only: lists all active subscription plans)
router.get("/", adminOnly as any, getAllRentals as any);

// PUT /api/rentals/:id (extend or cancel / approve)
router.put("/:id", updateRentalState as any);

export default router;
