import { Router } from "express";
import { getProducts, getProductById, createProduct, updateProduct, deleteProduct } from "../controllers/productController.ts";
import { protect, adminOnly } from "../middleware/authMiddleware.ts";

const router = Router();

// GET /api/products
router.get("/", getProducts);

// GET /api/products/:id
router.get("/:id", getProductById);

// POST /api/products (Admin only)
router.post("/", protect as any, adminOnly as any, createProduct);

// PUT /api/products/:id (Admin only)
router.put("/:id", protect as any, adminOnly as any, updateProduct);

// DELETE /api/products/:id (Admin only)
router.delete("/:id", protect as any, adminOnly as any, deleteProduct);

export default router;
