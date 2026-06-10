import { Response } from "express";
import { MaintenanceRequestModel } from "../models/MaintenanceRequest.ts";
import { AuthenticatedRequest } from "../middleware/authMiddleware.ts";

export async function createMaintenanceRequest(req: AuthenticatedRequest, res: Response) {
  try {
    const { productId, issueDescription } = req.body;
    const userId = req.user!.id;

    if (!productId || !issueDescription) {
      res.status(400).json({ message: "Product designation and clear descriptions of defect issue are required" });
      return;
    }

    const ticket = await MaintenanceRequestModel.create({
      user: userId,
      product: productId,
      issueDescription,
      status: "pending"
    });

    res.status(201).json({
      message: "Maintenance assist ticket submitted successfully",
      ticket
    });
  } catch (err: any) {
    console.error("Creating maintenance requests issue:", err);
    res.status(500).json({ message: "Server error initiating support request", error: err.message });
  }
}

export async function getMaintenanceRequests(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user!.id;
    const isUserAdmin = req.user!.role === "admin";

    // Admins view all, Standard users view only self-requests
    const filter = isUserAdmin ? {} : { user: userId };
    const tickets = await MaintenanceRequestModel.find(filter);

    res.json(tickets);
  } catch (err: any) {
    console.error("Gathering maintenance request logs issue:", err);
    res.status(500).json({ message: "Server error retrieving support logs", error: err.message });
  }
}

export async function updateMaintenanceStatus(req: AuthenticatedRequest, res: Response) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const isUserAdmin = req.user!.role === "admin";

    if (!isUserAdmin) {
      res.status(403).json({ message: "Access denied. Only platform admins can manipulate ticket repair stages." });
      return;
    }

    if (!status || !["pending", "resolving", "resolved"].includes(status)) {
      res.status(400).json({ message: "Invalid status state. Must be 'pending', 'resolving', 'resolved'." });
      return;
    }

    const updated = await MaintenanceRequestModel.findByIdAndUpdate(id, { status });
    if (!updated) {
      res.status(404).json({ message: "Maintenance support ticket not found" });
      return;
    }

    res.json({
      message: "Maintenance request ticket updated successfully",
      ticket: updated
    });
  } catch (err: any) {
    console.error("Error setting maintenance ticket progress:", err);
    res.status(500).json({ message: "Server error adjusting support ticket state", error: err.message });
  }
}
