import express from "express";
import {
  getAlerts,
  markAllAlertsRead,
  getSiteConfig,
  updateSiteConfig,
  updateCohortStatus,
  submitContactInquiry,
} from "../controllers/systemController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Public & read-only config/contact endpoints
router.get("/config", getSiteConfig);
router.post("/contact", submitContactInquiry);

// Authenticated read-only alerts
router.get("/alerts", protect, authorize("INVESTIGATOR", "ADMIN", "AUDITOR"), getAlerts);

// Protected mutations
router.patch("/alerts/mark-all-read", protect, authorize("INVESTIGATOR", "ADMIN", "AUDITOR"), markAllAlertsRead);
router.put("/config", protect, authorize("ADMIN"), updateSiteConfig);
router.patch("/config/cohort-status", protect, authorize("ADMIN"), updateCohortStatus);

export default router;