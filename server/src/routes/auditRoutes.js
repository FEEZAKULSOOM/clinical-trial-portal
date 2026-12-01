import express from "express";
import { exportAuditLogsCSV } from "../controllers/auditController.js";
import AuditLog from "../models/AuditLog.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Export route MUST sit above /:id routes (Compliance Officer only)
router.get("/export", protect, authorize("AUDITOR"), exportAuditLogsCSV);

// GET /api/audit-logs (Compliance Officer only)
router.get("/", protect, authorize("AUDITOR"), async (req, res) => {
  try {
    const { action, operator, operatorRole, targetId } = req.query;
    const filter = {};
    if (action && action !== "ALL") filter.action = action;
    if (operator) filter.operator = operator;
    if (operatorRole) filter.operatorRole = operatorRole;
    if (targetId) filter.targetId = targetId;

    const logs = await AuditLog.find(filter).sort({ timestamp: -1 });
    res.status(200).json({ success: true, count: logs.length, data: logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;