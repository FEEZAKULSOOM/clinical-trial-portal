import Alert from "../models/Alert.js";
import SiteConfig from "../models/SiteConfig.js";
import Candidate from "../models/Candidate.js";
import { logAuditEvent } from "../utils/auditLogger.js";

// GET /api/alerts - Fetch recent alerts
export const getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find().sort({ createdAt: -1 }).limit(20);
    console.log(`[AURA-SERVER] [ALERTS] Retrieved ${alerts.length} alerts.`);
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
    console.log("[AURA-SERVER] [ALERTS] All alerts marked as read.");
    res.status(200).json({ success: true, message: "All alerts marked as read." });
  } catch (err) {
    console.error("[AURA-SERVER] [ALERTS-MARK-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/config - Fetch active site configuration
export const getSiteConfig = async (req, res) => {
  try {
    let config = await SiteConfig.findOne();
    if (!config) {
      config = await SiteConfig.create({});
      console.log("[AURA-SERVER] [CONFIG] Created default site configuration.");
    }
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    console.error("[AURA-SERVER] [CONFIG-GET-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/config - Update site configuration & site intake pause state
export const updateSiteConfig = async (req, res) => {
  try {
    const {
      siteId,
      telemetryRate,
      enforce21CFR11,
      alertThreshold,
      siteFrozen,
      reason,
    } = req.body;

    let config = await SiteConfig.findOne();
    if (!config) {
      config = new SiteConfig();
    }

    const previousFrozen = Boolean(config.siteFrozen);
    const changingPause = siteFrozen !== undefined && Boolean(siteFrozen) !== previousFrozen;

    if (changingPause && (!reason || !reason.trim())) {
      return res.status(400).json({
        success: false,
        message: "Provide a reason before pausing or reopening site intake.",
      });
    }

    if (siteId !== undefined) config.siteId = siteId;
    if (telemetryRate !== undefined) config.telemetryRate = telemetryRate;
    if (enforce21CFR11 !== undefined) config.enforce21CFR11 = Boolean(enforce21CFR11);
    if (alertThreshold !== undefined) config.alertThreshold = alertThreshold;
    if (siteFrozen !== undefined) config.siteFrozen = Boolean(siteFrozen);

    await config.save();

    if (changingPause) {
      const actionName = config.siteFrozen
        ? "SITE_RECRUITMENT_FREEZE"
        : "SITE_RECRUITMENT_UNFREEZE";
      const previousValue = previousFrozen ? "Recruiting" : "Paused";
      const newValue = config.siteFrozen ? "Paused" : "Recruiting";
      const resolvedOperator = req.user?.name || req.user?.email || "Site Administrator";
      const resolvedRole = req.user?.role || "ADMIN";

      await logAuditEvent({
        operator: resolvedOperator,
        operatorRole: resolvedRole,
        action: actionName,
        targetId: config.siteId || "US-MA-001",
        previousValue,
        newValue,
        reason: reason.trim(),
      });
    }

    console.log("[AURA-SERVER] [CONFIG] Updated site settings:", config);
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    console.error("[AURA-SERVER] [CONFIG-PUT-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/config/cohort-status - Pause/reopen cohort intake or adjust capacity
export const updateCohortStatus = async (req, res) => {
  try {
    const { cohortId, status, quota, reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Provide a reason before updating cohort status or capacity.",
      });
    }

    let config = await SiteConfig.findOne();
    if (!config) {
      config = await SiteConfig.create({});
    }

    const target = config.cohorts.find((c) => c.id === cohortId);
    if (!target) {
      return res.status(404).json({ success: false, message: "Cohort not found." });
    }

    const previousState = `Status: ${target.status}, Capacity: ${target.quota}`;

    if (status !== undefined) {
      target.status = status;
    }

    if (quota !== undefined) {
      const parsedQuota = Number(quota);
      if (!Number.isInteger(parsedQuota) || parsedQuota < 1) {
        return res.status(400).json({
          success: false,
          message: "Capacity must be a whole number of at least 1.",
        });
      }

      const cohortKey = target.name.split(":")[0].trim();
      const activeEnrolledCount = await Candidate.countDocuments({
        cohort: { $in: [cohortKey, target.name, target.id] },
        status: { $in: ["Active", "Pending"] },
      });

      if (parsedQuota < activeEnrolledCount) {
        return res.status(400).json({
          success: false,
          message: `Capacity (${parsedQuota}) cannot be lower than current enrolled/pending count (${activeEnrolledCount}).`,
        });
      }

      target.quota = parsedQuota;
    }

    await config.save();

    const nextState = `Status: ${target.status}, Capacity: ${target.quota}`;
    const resolvedOperator = req.user?.name || req.user?.email || "Site Administrator";
    const resolvedRole = req.user?.role || "ADMIN";
    const actionName =
      target.status?.includes("Locked") || target.status === "Frozen" || target.status === "Paused"
        ? "COHORT_CAPACITY_FREEZE"
        : "COHORT_STATUS_UPDATE";

    await logAuditEvent({
      operator: resolvedOperator,
      operatorRole: resolvedRole,
      action: actionName,
      targetId: cohortId,
      previousValue: previousState,
      newValue: nextState,
      reason: reason.trim(),
    });

    res.status(200).json({ success: true, data: config.cohorts });
  } catch (err) {
    console.error("[AURA-SERVER] [COHORT-STATUS-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/system/contact - General contact & pilot request handler
export const submitContactInquiry = async (req, res) => {
  try {
    const organization = String(req.body?.organization || req.body?.institution || "").trim();
    const email = String(req.body?.email || "").trim();
    const role = String(req.body?.role || "").trim();
    const inquiryType = String(req.body?.inquiryType || req.body?.subject || "general").trim();
    const message = String(req.body?.message || req.body?.notes || "").trim();

    if (!organization || !email || !role || !message) {
      return res.status(400).json({
        success: false,
        message: "Organization, email, role, and message are required.",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    // Optional SMTP dispatch when SMTP_USER and SMTP_PASS are configured in backend .env
    let emailSent = false;
    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const nodemailer = await import("nodemailer");
        const transporter = nodemailer.default.createTransport({
          service: process.env.SMTP_SERVICE || "gmail",
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        await transporter.sendMail({
          from: process.env.SMTP_USER,
          to: process.env.CONTACT_RECIPIENT || "auraclinicalintelligence@gmail.com",
          replyTo: email,
          subject: `[AURA ${inquiryType.toUpperCase()}] Inquiry from ${organization} (${role})`,
          text: [
            `Protocol: AURA-2026-ONC · Site: US-MA-001`,
            `Inquiry Type: ${inquiryType}`,
            `Organization: ${organization}`,
            `Role: ${role}`,
            `Reply Email: ${email}`,
            ``,
            `Message:`,
            message,
          ].join("\n"),
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn("[AURA-SERVER] [CONTACT-MAIL-WARN]", mailErr.message);
      }
    }

    console.log("[AURA-SERVER] [CONTACT] Received inquiry:", {
      organization,
      role,
      inquiryType,
      emailSent,
    });

    return res.status(201).json({
      success: true,
      emailSent,
      message: "Your inquiry has been received for Protocol AURA-2026-ONC (Site US-MA-001).",
    });
  } catch (err) {
    console.error("[AURA-SERVER] [CONTACT-ERR]", err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
};