import Alert from "../models/Alert.js";
import SiteConfig from "../models/SiteConfig.js";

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
      // Seed initial default document if empty
      config = await SiteConfig.create({
        siteId: "US-MA-001",
        telemetryRate: "250Hz",
        enforce21CFR11: true,
        alertThreshold: "High Only",
      });
      console.log("[AURA-SERVER] [CONFIG] Seeded default SiteConfig document.");
    }
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    console.error("[AURA-SERVER] [CONFIG-GET-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/config - Update trial site configuration
export const updateSiteConfig = async (req, res) => {
  try {
    const { siteId, telemetryRate, enforce21CFR11, alertThreshold } = req.body;
    let config = await SiteConfig.findOne();

    if (!config) {
      config = new SiteConfig();
    }

    if (siteId !== undefined) config.siteId = siteId;
    if (telemetryRate !== undefined) config.telemetryRate = telemetryRate;
    if (enforce21CFR11 !== undefined) config.enforce21CFR11 = enforce21CFR11;
    if (alertThreshold !== undefined) config.alertThreshold = alertThreshold;

    await config.save();
    console.log("[AURA-SERVER] [CONFIG] Updated persistent site parameters:", config);
    res.status(200).json({ success: true, data: config });
  } catch (err) {
    console.error("[AURA-SERVER] [CONFIG-PUT-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};