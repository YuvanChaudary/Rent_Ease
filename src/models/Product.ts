import mongoose, { Schema, Document } from "mongoose";
import { localDb, LocalProduct } from "../db/localDb.ts";
import { isMongoActive } from "../db/dbConnect.ts";

export interface IProduct extends Document {
  name: string;
  description: string;
  category: "Furniture" | "Appliances";
  monthlyRent: number;
  securityDeposit: number;
  tenureOptions: number[];
  quantity: number;
  image: string;
  available: boolean;
  createdAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, enum: ["Furniture", "Appliances"], required: true },
  monthlyRent: { type: Number, required: true },
  securityDeposit: { type: Number, required: true },
  tenureOptions: { type: [Number], default: [3, 6, 12] },
  quantity: { type: Number, required: true, default: 1 },
  image: { type: String, required: true },
  available: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export const MongoProductModel = mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);

export const ProductModel = {
  async find(filter: any = {}) {
    if (isMongoActive()) {
      return await (MongoProductModel as any).find(filter).lean();
    }
    const products = localDb.getProducts();
    // Handle simple categories if needed
    if (filter && filter.category) {
      return products.filter(p => p.category === filter.category);
    }
    return products;
  },

  async findById(id: string) {
    if (isMongoActive()) {
      return await (MongoProductModel as any).findById(id).lean();
    }
    return localDb.getProduct(id) || null;
  },

  async create(data: Partial<IProduct>) {
    if (isMongoActive()) {
      const p = new (MongoProductModel as any)(data);
      return await p.save();
    }
    const newId = "product-" + Math.random().toString(36).substr(2, 9);
    const p: LocalProduct = {
      id: newId,
      name: data.name || "",
      description: data.description || "",
      category: data.category || "Furniture",
      monthlyRent: Number(data.monthlyRent) || 0,
      securityDeposit: Number(data.securityDeposit) || 0,
      tenureOptions: data.tenureOptions && data.tenureOptions.length ? data.tenureOptions : [3, 6, 12],
      quantity: Number(data.quantity) || 1,
      image: data.image || "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800",
      available: data.available !== undefined ? data.available : true,
      createdAt: new Date().toISOString(),
    };
    localDb.addProduct(p);
    return p;
  },

  async findByIdAndUpdate(id: string, updates: Partial<IProduct>) {
    if (isMongoActive()) {
      return await (MongoProductModel as any).findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    // Convert update formats
    const converted: Partial<LocalProduct> = {};
    if (updates.name !== undefined) converted.name = updates.name;
    if (updates.description !== undefined) converted.description = updates.description;
    if (updates.category !== undefined) converted.category = updates.category;
    if (updates.monthlyRent !== undefined) converted.monthlyRent = Number(updates.monthlyRent);
    if (updates.securityDeposit !== undefined) converted.securityDeposit = Number(updates.securityDeposit);
    if (updates.tenureOptions !== undefined) converted.tenureOptions = updates.tenureOptions;
    if (updates.quantity !== undefined) {
      converted.quantity = Number(updates.quantity);
      converted.available = converted.quantity > 0;
    }
    if (updates.image !== undefined) converted.image = updates.image;
    if (updates.available !== undefined) converted.available = updates.available;

    const p = localDb.updateProduct(id, converted);
    return p || null;
  },

  async findByIdAndDelete(id: string) {
    if (isMongoActive()) {
      return await (MongoProductModel as any).findByIdAndDelete(id).lean();
    }
    const item = localDb.getProduct(id);
    if (item) {
      localDb.deleteProduct(id);
      return item;
    }
    return null;
  }
};
