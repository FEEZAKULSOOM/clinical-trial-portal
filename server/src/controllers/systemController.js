import Alert from "../models/Alert.js";
import SiteConfig from "../models/SiteConfig.js";
import AuditLog from "../models/AuditLog.js";
import crypto from "crypto";

// GET /api/alerts - Fetch all recent clinical alerts
export const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 }).limit(20);
    console.log(`[AURA-SERVER] [ALERTS] Retrieved ${alerts.length} live database alerts.`);
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (err) {
    console.error("[AURA-SERVER] [ALERTS-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/alerts/mark-all-read - Mark all alerts as read
export const markAllAlertsRead = async (req, res) => {
  try {
    await Alert.updateMany({ read: false }, { $set: { read: true } });
    console.log("[AURA-SERVER] [ALERTS] All alerts marked as read in MongoDB.");
    res.status(200).json({ success: true, message: "All alerts marked as read" });
  } catch (err) {
    console.error("[AURA-SERVER] [ALERTS-MARK-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/config - Fetch active trial site configuration
export const getSiteConfig = async (req, res) => {
  try {
    let config = await SiteConfig.findOne();
    if (!config) {
      config = await SiteConfig.create({});
      console.log("[AURA-SERVER] [CONFIG] Seeded default SiteConfig document.");
    }
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    console.error("[AURA-SERVER] [CONFIG-GET-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/config - Update trial site configuration & global freeze
export const updateSiteConfig = async (req, res) => {
  try {
    const { siteId, telemetryRate, enforce21CFR11, alertThreshold, siteFrozen, operator, reason } = req.body;
    let config = await SiteConfig.findOne();

    if (!config) {
      config = new SiteConfig();
    }

    const previousFrozen = config.siteFrozen;

    if (siteId !== undefined) config.siteId = siteId;
    if (telemetryRate !== undefined) config.telemetryRate = telemetryRate;
    if (enforce21CFR11 !== undefined) config.enforce21CFR11 = enforce21CFR11;
    if (alertThreshold !== undefined) config.alertThreshold = alertThreshold;
    if (siteFrozen !== undefined) config.siteFrozen = siteFrozen;

    await config.save();

    // 21 CFR Part 11 Audit Trail for Site Freeze toggles
    if (siteFrozen !== undefined && siteFrozen !== previousFrozen) {
      const actionName = siteFrozen ? "SITE_RECRUITMENT_FREEZE" : "SITE_RECRUITMENT_UNFREEZE";
      const rawPayload = JSON.stringify({ siteFrozen, time: Date.now() });
      const hash = crypto.createHash("sha256").update(rawPayload).digest("hex");

      await AuditLog.create({
        timestamp: new Date().toISOString(),
        operator: operator || "Marcus Thorne (Admin)",
        action: actionName,
        targetId: config.siteId || "SITE-WIDE",
        diff: `Site Recruitment -> ${siteFrozen ? "LOCKED" : "ACTIVE"}`,
        reason: reason || "Trial governance site intake gate update",
        sha256Hash: hash,
      });
    }

    console.log("[AURA-SERVER] [CONFIG] Updated persistent site parameters:", config);
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    console.error("[AURA-SERVER] [CONFIG-PUT-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/config/cohort-status - Lock/Unlock individual cohort
export const updateCohortStatus = async (req, res) => {
  try {
    const { cohortId, status, quota, operator } = req.body;
    let config = await SiteConfig.findOne();

    if (!config) {
      config = await SiteConfig.create({});
    }

    const target = config.cohorts.find((c) => c.id === cohortId);
    if (!target) {
      return res.status(404).json({ success: false, message: "Cohort not found in site config" });
    }

    if (status !== undefined) target.status = status;
    if (quota !== undefined) target.quota = quota;

    await config.save();

    // 21 CFR Part 11 Ledger Entry
    const rawPayload = JSON.stringify({ cohortId, status, quota, time: Date.now() });
    const hash = crypto.createHash("sha256").update(rawPayload).digest("hex");

    await AuditLog.create({
      timestamp: new Date().toISOString(),
      operator: operator || "Marcus Thorne (Admin)",
      action: status?.includes("Locked") ? "COHORT_CAPACITY_FREEZE" : "COHORT_STATUS_UPDATE",
      targetId: cohortId,
      diff: `Status: ${target.status}, Quota: ${target.quota}`,
      reason: "Cohort operational threshold modified by administrator",
      sha256Hash: hash,
    });

    res.status(200).json({ success: true, data: config.cohorts });
  } catch (err) {
    console.error("[AURA-SERVER] [COHORT-STATUS-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};