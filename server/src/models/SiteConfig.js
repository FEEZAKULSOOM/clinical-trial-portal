import mongoose from "mongoose";

const CohortSchema = new mongoose.Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  indication: { type: String, required: true },
  requiresEgfrMutation: { type: Boolean, default: false },
  quota: { type: Number, default: 40 },
  status: {
    type: String,
    enum: ["Recruiting", "Paused", "Locked (Capacity)", "Frozen"],
    default: "Recruiting",
  },
});

const SiteConfigSchema = new mongoose.Schema(
  {
    siteId: { type: String, default: "US-MA-001" },
    protocolId: { type: String, default: "AURA-2026-ONC" },
    telemetryRate: { type: String, default: "250Hz" },
    enforce21CFR11: { type: Boolean, default: false },
    alertThreshold: { type: String, default: "High Only" },
    siteFrozen: { type: Boolean, default: false },
    cohorts: {
      type: [CohortSchema],
      default: [
        {
          id: "cohort-b1",
          name: "Cohort B-1: Solid Tumors (50mg)",
          indication: "Solid Tumors",
          requiresEgfrMutation: false,
          quota: 40,
          status: "Recruiting",
        },
        {
          id: "cohort-b2",
          name: "Cohort B-2: Metastatic Melanoma (100mg)",
          indication: "Metastatic Melanoma",
          requiresEgfrMutation: false,
          quota: 35,
          status: "Recruiting",
        },
        {
          id: "cohort-b3",
          name: "Cohort B-3: EGFR Targeted (200mg)",
          indication: "Non-Small Cell Lung Cancer",
          requiresEgfrMutation: true,
          quota: 50,
          status: "Recruiting",
        },
      ],
    },
  },
  { timestamps: true }
);

export default mongoose.models.SiteConfig || mongoose.model("SiteConfig", SiteConfigSchema);