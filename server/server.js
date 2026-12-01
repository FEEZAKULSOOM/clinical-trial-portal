import express from "express";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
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

// Required when deployed behind Render / Railway / Vercel reverse proxies so rate limiting tracks real client IPs
app.set("trust proxy", 1);

// Strict CORS & Preflight Middleware: runs first on every request
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "https://clinical-trial-portal-tau.vercel.app",
]
  .filter(Boolean)
  .map((url) => url.replace(/\/+$/, ""));

app.use((req, res, next) => {
  const origin = req.headers.origin ? req.headers.origin.replace(/\/+$/, "") : null;

  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  }

  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      success: false,
      statusCode: 403,
      error: "FORBIDDEN_ORIGIN",
      message: `Origin not allowed by CORS policy: ${origin}`,
    });
  }

  next();
});

app.use(express.json());
app.use(cookieParser());

// Brute-force protection on login endpoint
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10, // Max 10 login attempts per IP per window
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    statusCode: 429,
    error: "TOO_MANY_REQUESTS",
    message: "Too many login attempts. Please wait 15 minutes before retrying.",
  },
});

// Mount API Routes
app.use("/api/auth/login", loginLimiter);
app.use("/api/auth", authRoutes);
app.use("/api", systemRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/audit-logs", auditRoutes);

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", service: "AURA Clinical Intelligence API" });
});

// 404 Handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    error: "NOT_FOUND",
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const errorCode =
    err.code ||
    (statusCode === 401
      ? "UNAUTHORIZED"
      : statusCode === 403
      ? "FORBIDDEN"
      : statusCode === 404
      ? "NOT_FOUND"
      : "INTERNAL_SERVER_ERROR");

  console.error(`[AURA-SERVER] [${errorCode}] ${err.message}`);

  res.status(statusCode).json({
    success: false,
    statusCode,
    error: errorCode,
    message: err.message || "Unexpected server error",
  });
});

// Seed default institutional accounts into MongoDB if collection is empty
seedDefaultUsers();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[AURA-SERVER] Express running on port ${PORT}`);
});