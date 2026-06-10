import { Router } from "express";
import { getAdminDashboardStats, getAllUsers, toggleUserBlockStatus, deleteUserAccount } from "../controllers/adminController.ts";
import { protect, adminOnly } from "../middleware/authMiddleware.ts";

const router = Router();

// Secure admin-only APIs
router.use(protect as any);
router.use(adminOnly as any);

// GET /api/admin/stats
router.get("/stats", getAdminDashboardStats as any);

// GET /api/admin/users
router.get("/users", getAllUsers as any);

// PUT /api/admin/users/:id/block
router.put("/users/:id/block", toggleUserBlockStatus as any);

// DELETE /api/admin/users/:id
router.delete("/users/:id", deleteUserAccount as any);

export default router;
