import mongoose, { Schema, Document } from "mongoose";
import { localDb } from "../db/localDb.ts";
import { isMongoActive } from "../db/dbConnect.ts";

export interface ICartItem {
  product: mongoose.Types.ObjectId | string;
  tenure: number;
  quantity: number;
}

export interface ICart extends Document {
  user: mongoose.Types.ObjectId | string;
  items: ICartItem[];
}

const CartSchema = new Schema<ICart>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  items: [
    {
      product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
      tenure: { type: Number, required: true, default: 3 },
      quantity: { type: Number, required: true, default: 1 }
    }
  ]
});

export const MongoCartModel = mongoose.models.Cart || mongoose.model<ICart>("Cart", CartSchema);

export const CartModel = {
  // Returns a Cart fully populated with products
  async findOne(filter: { user: string }) {
    if (isMongoActive()) {
      return await (MongoCartModel as any).findOne({ user: filter.user }).populate("items.product").lean();
    }
    const cart = localDb.getCart(filter.user);

    // Build Mongoose-like structure
    const populatedItems = cart.items.map(item => {
      const pObj = localDb.getProduct(item.productId);
      return {
        product: pObj || { id: item.productId, name: "Deleted Product", monthlyRent: 0, securityDeposit: 0 },
        tenure: item.tenure,
        quantity: item.quantity
      };
    });

    return {
      user: filter.user,
      items: populatedItems
    };
  },

  async update(userId: string, items: { productId: string; tenure: number; quantity: number }[]) {
    if (isMongoActive()) {
      // Format items with dynamic mongoose keys
      const formatted = items.map(item => ({
        product: item.productId,
        tenure: item.tenure,
        quantity: item.quantity
      }));
      return await (MongoCartModel as any).findOneAndUpdate(
        { user: userId },
        { user: userId, items: formatted },
        { upsert: true, new: true }
      ).populate("items.product").lean();
    }

    localDb.saveCart(userId, items);
    return this.findOne({ user: userId });
  },

  // Completely clear cart for user on checkout
  async clear(userId: string) {
    if (isMongoActive()) {
      return await (MongoCartModel as any).findOneAndUpdate(
        { user: userId },
        { items: [] },
        { new: true }
      );
    }
    localDb.saveCart(userId, []);
    return { user: userId, items: [] };
  }
};
