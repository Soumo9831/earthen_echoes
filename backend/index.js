import express from "express";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import productRoutes from "./routes/product.routes.js";
import userRoutes from "./routes/user.routes.js";
import cartRoutes from "./routes/cart.routes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDir = path.join(__dirname, 'Uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

// Connect Database
connectDB();

// Middleware
app.use(express.json());
app.use(cors());
app.use('/Uploads', express.static(uploadsDir));

// Default routes
app.get("/", (req, res) => {
  res.send("Backend with MongoDB connected 🚀 (ESM version)");
});

app.get("/dummyRoute", (req, res) => {
  res.send("Dummy route is running 🚀 (ESM version)");
});

// API routes
app.use("/api", productRoutes);
app.use("/api", userRoutes);
app.use("/api/cart", cartRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server started on http://localhost:${PORT}`);
});