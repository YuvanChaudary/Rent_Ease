import mongoose from "mongoose";

let isConnected = false;

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.info("💡 MONGODB_URI is not configured in .env. Falling back seamlessly to RentEase resilient JSON database for this sandbox environment.");
    return false;
  }

  if (isConnected) {
    return true;
  }

  try {
    const db = await mongoose.connect(uri);
    isConnected = db.connections[0].readyState === 1;
    console.log("✅ Successfully connected to MongoDB Atlas database.");
    return true;
  } catch (err) {
    console.error("❌ MongoDB connection error: ", err);
    console.info("💡 Falling back to RentEase resilient local JSON database file state.");
    return false;
  }
}

export function isMongoActive(): boolean {
  return !!(process.env.MONGODB_URI && isConnected);
}
