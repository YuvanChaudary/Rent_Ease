import mongoose, { Schema, Document } from "mongoose";
import { localDb, LocalRental } from "../db/localDb.ts";
import { isMongoActive } from "../db/dbConnect.ts";

export interface IRental extends Document {
  user: mongoose.Types.ObjectId | string;
  product: mongoose.Types.ObjectId | string;
  deliveryAddress: string;
  deliveryDate: Date;
  rentalStartDate: Date;
  rentalEndDate: Date;
  monthlyRent: number;
  securityDeposit: number;
  status: "pending" | "approved" | "rejected" | "active" | "completed" | "cancelled";
  createdAt: Date;
}

const RentalSchema = new Schema<IRental>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
  deliveryAddress: { type: String, required: true },
  deliveryDate: { type: Date, required: true },
  rentalStartDate: { type: Date, required: true },
  rentalEndDate: { type: Date, required: true },
  monthlyRent: { type: Number, required: true },
  securityDeposit: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected", "active", "completed", "cancelled"],
    default: "pending"
  },
  createdAt: { type: Date, default: Date.now }
});

export const MongoRentalModel = mongoose.models.Rental || mongoose.model<IRental>("Rental", RentalSchema);

export const RentalModel = {
  async find(filter: any = {}) {
    if (isMongoActive()) {
      return await (MongoRentalModel as any).find(filter).populate("user").populate("product").lean();
    }
    const rentals = localDb.getRentals();
    const result = rentals.filter(r => {
      if (filter.user && r.userId !== filter.user) return false;
      if (filter.status && r.status !== filter.status) return false;
      return true;
    });

    // Hydrate fields of user and product to mimic Mongo population
    return result.map(r => ({
      _id: r.id,
      id: r.id,
      userId: r.userId,
      productId: r.productId,
      // Create nested populated references
      user: localDb.getUsers().find(u => u.id === r.userId) || { id: r.userId, name: "Deleted User" },
      product: localDb.getProduct(r.productId) || { id: r.productId, name: "Deleted Product", monthlyRent: r.monthlyRent, securityDeposit: r.securityDeposit },
      deliveryAddress: r.deliveryAddress,
      deliveryDate: new Date(r.deliveryDate),
      rentalStartDate: new Date(r.rentalStartDate),
      rentalEndDate: new Date(r.rentalEndDate),
      monthlyRent: r.monthlyRent,
      securityDeposit: r.securityDeposit,
      status: r.status,
      createdAt: new Date(r.createdAt)
    }));
  },

  async findById(id: string) {
    if (isMongoActive()) {
      return await (MongoRentalModel as any).findById(id).populate("user").populate("product").lean();
    }
    const r = localDb.getRental(id);
    if (!r) return null;
    return {
      _id: r.id,
      id: r.id,
      userId: r.userId,
      productId: r.productId,
      user: localDb.getUsers().find(u => u.id === r.userId) || { id: r.userId, name: "Deleted User" },
      product: localDb.getProduct(r.productId) || { id: r.productId, name: "Deleted Product", monthlyRent: r.monthlyRent, securityDeposit: r.securityDeposit },
      deliveryAddress: r.deliveryAddress,
      deliveryDate: new Date(r.deliveryDate),
      rentalStartDate: new Date(r.rentalStartDate),
      rentalEndDate: new Date(r.rentalEndDate),
      monthlyRent: r.monthlyRent,
      securityDeposit: r.securityDeposit,
      status: r.status,
      createdAt: new Date(r.createdAt)
    };
  },

  async create(data: Partial<IRental>) {
    if (isMongoActive()) {
      const r = new (MongoRentalModel as any)(data);
      return await r.save();
    }
    const newId = "rental-" + Math.random().toString(36).substr(2, 9);
    const r: LocalRental = {
      id: newId,
      userId: String(data.user),
      productId: String(data.product),
      deliveryAddress: data.deliveryAddress || "",
      deliveryDate: data.deliveryDate ? data.deliveryDate.toISOString() : new Date().toISOString(),
      rentalStartDate: data.rentalStartDate ? data.rentalStartDate.toISOString() : new Date().toISOString(),
      rentalEndDate: data.rentalEndDate ? data.rentalEndDate.toISOString() : new Date().toISOString(),
      monthlyRent: Number(data.monthlyRent) || 0,
      securityDeposit: Number(data.securityDeposit) || 0,
      status: data.status || "pending",
      createdAt: new Date().toISOString()
    };
    localDb.addRental(r);
    return r;
  },

  async findByIdAndUpdate(id: string, updates: Partial<IRental>) {
    if (isMongoActive()) {
      return await (MongoRentalModel as any).findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const r = localDb.updateRental(id, updates as any);
    if (!r) return null;
    return this.findById(id);
  }
};
