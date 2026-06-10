import { Router } from "express";
import { getUserCart, addToCart, updateCartItem, deleteCartItem } from "../controllers/cartController.ts";
import { protect } from "../middleware/authMiddleware.ts";

const router = Router();

// Secure all cart APIs
router.use(protect as any);

// GET /api/cart
router.get("/", getUserCart as any);

// POST /api/cart
router.post("/", addToCart as any);

// PUT /api/cart
router.put("/", updateCartItem as any);

// DELETE /api/cart/:id
router.delete("/:id", deleteCartItem as any);

export default router;
