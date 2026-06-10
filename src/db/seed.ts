import bcrypt from "bcryptjs";
import { UserModel } from "../models/User.ts";

export async function seedUsers() {
  try {
    const list = await UserModel.find();
    if (list && list.length > 0) {
      console.log("👥 Users already exist in database, skipping default seeds.");
      return;
    }

    console.info("🌱 Seeding default users for login sandbox...");
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash("password123", salt);

    // Seed Admin user
    await UserModel.create({
      name: "RentEase Admin",
      email: "admin@rentease.com",
      passwordHash: passwordHash,
      phone: "+1 (555) 0199",
      address: "RentEase Headquarters, San Francisco, CA",
      role: "admin",
      isBlocked: false,
    });

    // Seed Standard Customer user
    await UserModel.create({
      name: "Demo Customer",
      email: "customer@rentease.com",
      passwordHash: passwordHash,
      phone: "+1 (555) 0122",
      address: "456 Sunshine Blvd, Apt 4B, Los Angeles, CA",
      role: "user",
      isBlocked: false,
    });

    console.log("✅ Successfully seeded default sandbox profiles: admin@rentease.com and customer@rentease.com");
  } catch (err) {
    console.error("❌ Error seeding default users:", err);
  }
}
