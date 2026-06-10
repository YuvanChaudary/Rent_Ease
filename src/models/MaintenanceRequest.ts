import mongoose, { Schema, Document } from "mongoose";
import { localDb, LocalMaintenance } from "../db/localDb.ts";
import { isMongoActive } from "../db/dbConnect.ts";

export interface IMaintenanceRequest extends Document {
  user: mongoose.Types.ObjectId | string;
  product: mongoose.Types.ObjectId | string;
  issueDescription: string;
  status: "pending" | "resolving" | "resolved";
  createdAt: Date;
}

const MaintenanceRequestSchema = new Schema<IMaintenanceRequest>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  issueDescription: { type: String, required: true },
  status: {
    type: String,
    enum: ["pending", "resolving", "resolved"],
    default: "pending"
  },
  createdAt: { type: Date, default: Date.now }
});

export const MongoMaintenanceModel = mongoose.models.MaintenanceRequest || mongoose.model<IMaintenanceRequest>("MaintenanceRequest", MaintenanceRequestSchema);

export const MaintenanceRequestModel = {
  async find(filter: any = {}) {
    if (isMongoActive()) {
      return await (MongoMaintenanceModel as any).find(filter).populate("user").populate("product").lean();
    }
    const tickets = localDb.getMaintenance();
    const result = tickets.filter(t => {
      if (filter.user && t.userId !== filter.user) return false;
      if (filter.status && t.status !== filter.status) return false;
      return true;
    });

    return result.map(t => ({
      _id: t.id,
      id: t.id,
      userId: t.userId,
      productId: t.productId,
      user: localDb.getUsers().find(u => u.id === t.userId) || { id: t.userId, name: "Deleted User" },
      product: localDb.getProduct(t.productId) || { id: t.productId, name: "Deleted Product" },
      issueDescription: t.issueDescription,
      status: t.status,
      createdAt: new Date(t.createdAt)
    }));
  },

  async create(data: Partial<IMaintenanceRequest>) {
    if (isMongoActive()) {
      const m = new (MongoMaintenanceModel as any)(data);
      return await m.save();
    }
    const newId = "maint-" + Math.random().toString(36).substr(2, 9);
    const m: LocalMaintenance = {
      id: newId,
      userId: String(data.user),
      productId: String(data.product),
      issueDescription: data.issueDescription || "",
      status: data.status || "pending",
      createdAt: new Date().toISOString()
    };
    localDb.addMaintenance(m);
    return m;
  },

  async findByIdAndUpdate(id: string, updates: Partial<IMaintenanceRequest>) {
    if (isMongoActive()) {
      return await (MongoMaintenanceModel as any).findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const m = localDb.updateMaintenance(id, updates as any);
    if (!m) return null;
    return {
      _id: m.id,
      id: m.id,
      userId: m.userId,
      productId: m.productId,
      user: localDb.getUsers().find(u => u.id === m.userId) || { id: m.userId, name: "Deleted User" },
      product: localDb.getProduct(m.productId) || { id: m.productId, name: "Deleted Product" },
      issueDescription: m.issueDescription,
      status: m.status,
      createdAt: new Date(m.createdAt)
    };
  }
};
