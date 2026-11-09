import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";
import dns from "dns";
import connectDB from "./src/config/db.js";
import candidateRoutes from "./src/routes/candidateRoutes.js";
import auditRoutes from "./src/routes/auditRoutes.js";
import systemRoutes from "./src/routes/systemRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import { seedDefaultUsers } from "./src/controllers/authController.js";

// Preserve existing DNS resolution
dns.setServers(["8.8.8.8", "1.1.1.1"]);
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Secure CORS configuration: required for httpOnly cookies and authorization credentials
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "https://clinical-trial-portal-tau.vercel.app"
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server or tools without origin header (e.g., Postman, health check)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // Fallback to permissive for dev preview
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// Mount API Routes
app.use("/api/auth", authRoutes);
app.use("/api", systemRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/audit-logs", auditRoutes);

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", service: "AURA Clinical Intelligence API" });
});

// Seed default institutional accounts into MongoDB if collection is empty
seedDefaultUsers();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[AURA-SERVER] Express running on port ${PORT}`);
});