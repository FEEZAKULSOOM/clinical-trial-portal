import crypto from "crypto";
import Alert from "../models/Alert.js";
import SiteConfig from "../models/SiteConfig.js";
import AuditLog from "../models/AuditLog.js";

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
    const {
      siteId,
      telemetryRate,
      enforce21CFR11,
      alertThreshold,
      siteFrozen,
      operator,
      operatorRole,
      reason,
    } = req.body;

    let config = await SiteConfig.findOne();
    if (!config) {
      config = new SiteConfig();
    }

    const previousFrozen = Boolean(config.siteFrozen);

    if (siteId !== undefined) config.siteId = siteId;
    if (telemetryRate !== undefined) config.telemetryRate = telemetryRate;
    if (enforce21CFR11 !== undefined) config.enforce21CFR11 = enforce21CFR11;
    if (alertThreshold !== undefined) config.alertThreshold = alertThreshold;
    if (siteFrozen !== undefined) config.siteFrozen = Boolean(siteFrozen);

    await config.save();

    // 21 CFR Part 11 Audit Trail for Site Freeze toggles
    if (siteFrozen !== undefined && Boolean(siteFrozen) !== previousFrozen) {
      const actionName = config.siteFrozen
        ? "SITE_RECRUITMENT_FREEZE"
        : "SITE_RECRUITMENT_UNFREEZE";
      const previousValue = previousFrozen ? "LOCKED" : "ACTIVE";
      const newValue = config.siteFrozen ? "LOCKED" : "ACTIVE";
      const resolvedOperator = req.user?.name || operator || "Marcus Thorne";
      const resolvedRole = req.user?.role || operatorRole || "Site Administrator";
      const resolvedReason = reason?.trim() || "Trial governance site intake gate update";
      const timestamp = new Date();

      const payloadString = `${timestamp.toISOString()}|${resolvedOperator}|${actionName}|${config.siteId || "SITE-WIDE"}|${previousValue}|${newValue}|${resolvedReason}`;
      const hashDigest = crypto.createHash("sha256").update(payloadString).digest("hex");

      await AuditLog.create({
        timestamp,
        operator: resolvedOperator,
        operatorRole: resolvedRole,
        action: actionName,
        targetId: config.siteId || "SITE-WIDE",
        previousValue,
        newValue,
        reason: resolvedReason,
        hashDigest,
      });
    }

    console.log("[AURA-SERVER] [CONFIG] Updated persistent site parameters:", config);
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    console.error("[AURA-SERVER] [CONFIG-PUT-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/config/cohort-status - Lock/Unlock individual cohort or adjust quota
export const updateCohortStatus = async (req, res) => {
  try {
    const { cohortId, status, quota, operator, operatorRole, reason } = req.body;
    let config = await SiteConfig.findOne();

    if (!config) {
      config = await SiteConfig.create({});
    }

    const target = config.cohorts.find((c) => c.id === cohortId);
    if (!target) {
      return res.status(404).json({ success: false, message: "Cohort not found in site config" });
    }

    const previousState = `Status: ${target.status}, Quota: ${target.quota}`;

    if (status !== undefined) target.status = status;
    if (quota !== undefined) {
      const parsedQuota = Number(quota);
      if (Number.isNaN(parsedQuota) || parsedQuota < 1) {
        return res.status(400).json({ success: false, message: "Quota must be a positive number" });
      }
      target.quota = parsedQuota;
    }

    await config.save();

    const nextState = `Status: ${target.status}, Quota: ${target.quota}`;
    const resolvedOperator = req.user?.name || operator || "Marcus Thorne";
    const resolvedRole = req.user?.role || operatorRole || "Site Administrator";
    const resolvedReason = reason?.trim() || "Cohort operational threshold modified by administrator";
    const timestamp = new Date();
    const actionName = target.status?.includes("Locked")
      ? "COHORT_CAPACITY_FREEZE"
      : "COHORT_STATUS_UPDATE";

    const payloadString = `${timestamp.toISOString()}|${resolvedOperator}|${actionName}|${cohortId}|${previousState}|${nextState}|${resolvedReason}`;
    const hashDigest = crypto.createHash("sha256").update(payloadString).digest("hex");

    await AuditLog.create({
      timestamp,
      operator: resolvedOperator,
      operatorRole: resolvedRole,
      action: actionName,
      targetId: cohortId,
      previousValue: previousState,
      newValue: nextState,
      reason: resolvedReason,
      hashDigest,
    });

    res.status(200).json({ success: true, data: config.cohorts });
  } catch (err) {
    console.error("[AURA-SERVER] [COHORT-STATUS-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};