import express from "express";
import { exportAuditLogsCSV } from "../controllers/auditController.js";
import AuditLog from "../models/AuditLog.js";

const router = express.Router();

// Export route MUST sit above /:id routes
router.get("/export", exportAuditLogsCSV);

// GET /api/audit-logs
router.get("/", async (req, res) => {
  try {
    const { action, operator } = req.query;
    const filter = {};
    if (action) filter.action = action;
    if (operator) filter.operator = operator;

    const logs = await AuditLog.find(filter).sort({ timestamp: -1 });
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;