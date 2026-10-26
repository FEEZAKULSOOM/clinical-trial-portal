import mongoose from "mongoose";

const siteConfigSchema = new mongoose.Schema(
  {
    siteId: {
      type: String,
      default: "US-MA-001",
    },
    telemetryRate: {
      type: String,
      default: "250Hz",
    },
    enforce21CFR11: {
      type: Boolean,
      default: true,
    },
    alertThreshold: {
      type: String,
      default: "High Only",
    },
  },
  { timestamps: true }
);

export default mongoose.model("SiteConfig", siteConfigSchema);