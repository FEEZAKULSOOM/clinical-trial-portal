import express from "express";
import {
  getAlerts,
  markAllAlertsRead,
  getSiteConfig,
  updateSiteConfig,
} from "../controllers/systemController.js";

const router = express.Router();

router.get("/alerts", getAlerts);
router.patch("/alerts/mark-all-read", markAllAlertsRead);
router.get("/config", getSiteConfig);
router.put("/config", updateSiteConfig);

export default router;