const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const foodRoutes = require("./routes/foodRoutes");
const mealRoutes = require("./routes/mealRoutes");

const app = express();

// Validate required env vars at startup
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.trim() === "") {
  console.error("FATAL: JWT_SECRET is not set or empty. Exiting...");
  process.exit(1);
}

if (!process.env.FRONTEND_URL || process.env.FRONTEND_URL.trim() === "") {
  console.error("FATAL: FRONTEND_URL is not set or empty. Exiting...");
  process.exit(1);
}

app.use(helmet());
const allowedOrigins = new Set([
  process.env.FRONTEND_URL.replace(/\/$/, ""),
  ...(process.env.NODE_ENV !== "production"
    ? ["http://localhost:5173", "http://127.0.0.1:5173"]
    : [])
]);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.has(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }
    return callback(new Error("Origin not allowed by CORS"));
  }
}));
app.use(express.json({ limit: "10kb" }));

app.get("/", (req, res) => {
  res.json({ message: "NutriTrack API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/meals", mealRoutes);

// Basic error-handling middleware for unhandled errors
app.use((err, req, res, next) => {
  console.error("Unhandled error name:", err.name);
  console.error("Unhandled error message:", err.message);
  res.status(500).json({ message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`NutriTrack server running on port ${PORT}`);
  });
};

startServer();
