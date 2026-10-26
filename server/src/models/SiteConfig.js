import mongoose from "mongoose";

const CohortSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  indication: { type: String, default: "" },
  quota: { type: Number, default: 40 },
  status: { type: String, default: "Recruiting" } // "Recruiting" | "Locked (Capacity)" | "Frozen"
});

const SiteConfigSchema = new mongoose.Schema(
  {
    siteId: { type: String, default: "US-MA-001" },
    telemetryRate: { type: String, default: "250Hz" },
    enforce21CFR11: { type: Boolean, default: true },
    alertThreshold: { type: String, default: "High Only" },
    siteFrozen: { type: Boolean, default: false },
    cohorts: {
      type: [CohortSchema],
      default: [
        { id: "cohort-b1", name: "Cohort B-1: Low Dose (50mg)", indication: "Solid Tumors", quota: 40, status: "Recruiting" },
        { id: "cohort-b2", name: "Cohort B-2: Escalation (100mg)", indication: "Metastatic Melanoma", quota: 35, status: "Recruiting" },
        { id: "cohort-b3", name: "Cohort B-3: EGFR Targeted (200mg)", indication: "Non-Small Cell Lung Cancer", quota: 50, status: "Recruiting" },
      ]
    }
  },
  { timestamps: true }
);

export default mongoose.models.SiteConfig || mongoose.model("SiteConfig", SiteConfigSchema);