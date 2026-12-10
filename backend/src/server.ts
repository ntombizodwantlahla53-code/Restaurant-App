import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import pool from "./config/database";
import testRoutes from "./routes/rout";
import authRoutes from "./routes/authRoutes";
import foodRoutes from "./routes/foodRoutes";
import cartRoutes from "./routes/cartRoutes";
import adminOrderRoutes from "./routes/adminOrderRoutes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.get("/", (req, res) => {
  res.send("Restaurant App API is running");
});
app.use("/api", testRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/food", foodRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
const PORT = process.env.PORT || 5000;
const startServer = async () => {
  try {
    await pool.query("SELECT NOW()");
    console.log("Connected to Neon database successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
};
startServer();