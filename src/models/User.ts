import mongoose, { Schema, Document } from "mongoose";
import { localDb, LocalUser } from "../db/localDb.ts";
import { isMongoActive } from "../db/dbConnect.ts";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  phone: string;
  address: string;
  role: "user" | "admin";
  isBlocked: boolean;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, default: "" },
  role: { type: String, enum: ["user", "admin"], default: "user" },
  isBlocked: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Avoid re-compiling model in serverless frameworks
export const MongoUserModel = mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

// A unified User database accessor to allow seamless local fallback without MongoDB
export const UserModel = {
  async find() {
    if (isMongoActive()) {
      return await (MongoUserModel as any).find().lean();
    }
    return localDb.getUsers();
  },

  async findOne(filter: { email?: string; id?: string }) {
    if (isMongoActive()) {
      const query: any = {};
      if (filter.email) query.email = filter.email.toLowerCase();
      if (filter.id) query._id = filter.id;
      return await (MongoUserModel as any).findOne(query).lean();
    }
    const users = localDb.getUsers();
    if (filter.email) {
      return users.find(u => u.email.toLowerCase() === filter.email!.toLowerCase()) || null;
    }
    if (filter.id) {
      return users.find(u => u.id === filter.id) || null;
    }
    return null;
  },

  async findById(id: string) {
    if (isMongoActive()) {
      return await (MongoUserModel as any).findById(id).lean();
    }
    return localDb.getUsers().find(u => u.id === id) || null;
  },

  async create(userData: Partial<IUser>) {
    if (isMongoActive()) {
      const u = new (MongoUserModel as any)({
        ...userData,
        email: userData.email?.toLowerCase(),
      });
      return await u.save();
    }
    const newId = "user-" + Math.random().toString(36).substr(2, 9);
    const user: LocalUser = {
      id: newId,
      name: userData.name || "",
      email: userData.email?.toLowerCase() || "",
      passwordHash: userData.passwordHash || "",
      phone: userData.phone || "",
      address: userData.address || "",
      role: (userData.role as any) || "user",
      isBlocked: userData.isBlocked || false,
      createdAt: new Date().toISOString(),
    };
    localDb.addUser(user);
    return user;
  },

  async findByIdAndUpdate(id: string, updates: Partial<IUser>) {
    if (isMongoActive()) {
      return await (MongoUserModel as any).findByIdAndUpdate(id, updates, { new: true }).lean();
    }
    const user = localDb.updateUser(id, {
      ...updates,
      ...(updates.passwordHash ? { passwordHash: updates.passwordHash } : {}),
    } as any);
    return user || null;
  },

  async findByIdAndDelete(id: string) {
    if (isMongoActive()) {
      return await (MongoUserModel as any).findByIdAndDelete(id).lean();
    }
    const users = localDb.getUsers();
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
      const deleted = users[index];
      users.splice(index, 1);
      localDb.save();
      return deleted;
    }
    return null;
  }
};
