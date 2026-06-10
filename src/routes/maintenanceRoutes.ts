import { Router } from "express";
import { createMaintenanceRequest, getMaintenanceRequests, updateMaintenanceStatus } from "../controllers/maintenanceController.ts";
import { protect, adminOnly } from "../middleware/authMiddleware.ts";

const router = Router();

// Secure all maintenance APIs
router.use(protect as any);

// POST /api/maintenance
router.post("/", createMaintenanceRequest as any);

// GET /api/maintenance (Admins view all, users view self)
router.get("/", getMaintenanceRequests as any);

// PUT /api/maintenance/:id (Admin only: update stage)
router.put("/:id", adminOnly as any, updateMaintenanceStatus as any);

export default router;
