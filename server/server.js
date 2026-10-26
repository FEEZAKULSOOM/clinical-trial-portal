


import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import candidateRoutes from "./src/routes/candidateRoutes.js";
import auditRoutes from "./src/routes/auditRoutes.js";
import systemRoutes from "./src/routes/systemRoutes.js";


import dns from 'dns'
dns.setServers(['8.8.8.8', '1.1.1.1']);
dotenv.config();

connectDB();

const app = express();

app.use(cors());
app.use(express.json());
// Mount beside your other API routes
app.use("/api", systemRoutes);
app.use("/api/candidates", candidateRoutes);
app.use("/api/audit-logs", auditRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", service: "AURA Clinical Intelligence API" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[AURA-SERVER] Express running on port ${PORT}`);
});