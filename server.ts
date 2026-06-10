import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { connectDB } from "./src/db/dbConnect.ts";
import { seedUsers } from "./src/db/seed.ts";

// Import Routes
import authRoutes from "./src/routes/authRoutes.ts";
import productRoutes from "./src/routes/productRoutes.ts";
import cartRoutes from "./src/routes/cartRoutes.ts";
import rentalRoutes from "./src/routes/rentalRoutes.ts";
import maintenanceRoutes from "./src/routes/maintenanceRoutes.ts";
import adminRoutes from "./src/routes/adminRoutes.ts";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const PORT = 3000;

async function startServer() {
  // Connect to persistent database or fallback
  await connectDB();

  // Seed default sandbox user accounts if missing
  await seedUsers();

  const app = express();

  // Express body parsers
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Static assets or public uploads folder mapping
  const uploadsDir = path.join(process.cwd(), "uploads");
  app.use("/uploads", express.static(uploadsDir));

  // Mount APIs
  app.use("/api/auth", authRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/rentals", rentalRoutes);
  app.use("/api/maintenance", maintenanceRoutes);
  app.use("/api/admin", adminRoutes);

  // Healthcheck endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString() });
  });

  // Hot module replacement and development asset serving via Vite
  if (!isProduction) {
    console.info("⚡ Mounting Vite development server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static single page files
    const distPath = path.join(process.cwd(), "dist");
    console.info(`📦 Serving production build files from ${distPath}...`);
    app.use(express.static(distPath));
    app.all("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🤖 RentEase Backend running successfully on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error("❌ Failed to initiate RentEase server:", err);
  process.exit(1);
});
