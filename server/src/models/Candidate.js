import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    patientId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      default: "Candidate",
    },
    owner: {
      type: String,
      default: "Principal Investigator",
      trim: true,
    },
    age: {
      type: Number,
      required: true,
      min: 18,
      max: 110,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Female",
    },
    cohort: {
      type: String,
      enum: [
        "Cohort B-1: Solid Tumors (50mg)",
        "Cohort B-2: Metastatic Melanoma (100mg)",
        "Cohort B-3: EGFR Targeted (200mg)",
      ],
      required: true,
    },
    indication: {
      type: String,
      required: true,
      trim: true,
    },
    vitals: {
      heartRate: { type: Number, default: 72 },
      temp: { type: String, default: "98.6°F" },
      bp: { type: String, default: "120/80" },
      status: { type: String, default: "DEMO DATA - Normal" },
    },
    inclusionChecklist: {
      ageVerified: { type: Boolean, default: false },
      biomarkerVerified: { type: Boolean, default: false },
      priorTherapyCompleted: { type: Boolean, default: false },
      noBrainMetastases: { type: Boolean, default: false },
    },
    biomarkers: {
      her2Status: {
        type: String,
        enum: ["Positive", "Negative", "Not recorded"],
        required: true,
      },
      egfrMutation: {
        type: String,
        enum: ["Yes", "No", "Not recorded"],
        required: true,
      },
      pdl1Percent: {
        type: Number,
        min: 0,
        max: 100,
        default: null,
      },
      ecogStatus: {
        type: Number,
        min: 0,
        max: 4,
        default: null,
      },
      cancerStage: {
        type: String,
        enum: ["Stage I", "Stage II", "Stage III", "Stage IV", "Not recorded"],
        required: true,
      },
    },
    status: {
      type: String,
      enum: ["Screening", "Pending", "Active", "Disqualified", "Archived"],
      default: "Screening",
      index: true,
    },
    lastUpdated: {
      type: String,
      default: "Just now",
    },
  },
  { timestamps: true }
);

export function validateCohortDiagnosis({ cohort, indication, biomarkers }) {
  const diag = (indication || "").toLowerCase();
  const egfrMutated = biomarkers?.egfrMutation === "Yes";
  const her2Positive = biomarkers?.her2Status === "Positive";

  if (!cohort) {
    return { valid: false, reason: "Select a valid study cohort before continuing." };
  }

  if (cohort.startsWith("Cohort B-1")) {
    const isSolidTumor =
      diag.includes("solid") ||
      diag.includes("breast") ||
      diag.includes("ductal") ||
      diag.includes("carcinoma");
    if (!isSolidTumor) {
      return {
        valid: false,
        reason: "Cohort B-1 (Solid Tumors, 50mg) only accepts solid tumor diagnoses.",
      };
    }
    if (diag.includes("her2+") && !her2Positive) {
      return {
        valid: false,
        reason: "Diagnosis indicates HER2+ disease, so HER2 status cannot be Negative.",
      };
    }
  } else if (cohort.startsWith("Cohort B-2")) {
    const isMelanoma = diag.includes("melanoma");
    if (!isMelanoma) {
      return {
        valid: false,
        reason: "Cohort B-2 (Metastatic Melanoma, 100mg) only accepts melanoma diagnoses.",
      };
    }
    if (diag.includes("her2+") || her2Positive) {
      return {
        valid: false,
        reason: "HER2+ breast/solid tumor profiles do not match Cohort B-2 (Metastatic Melanoma).",
      };
    }
  } else if (cohort.startsWith("Cohort B-3")) {
    const isNsclc =
      diag.includes("non-small cell lung") || diag.includes("nsclc");
    if (!isNsclc || !egfrMutated) {
      return {
        valid: false,
        reason:
          "Cohort B-3 (EGFR Targeted, 200mg) requires Non-Small Cell Lung Cancer with EGFR mutation = Yes.",
      };
    }
  }

  return { valid: true };
}

candidateSchema.pre("save", function (next) {
  const hasCoreBiomarkers =
    Boolean(this.biomarkers?.her2Status) &&
    this.biomarkers?.her2Status !== "Not recorded" &&
    Boolean(this.biomarkers?.egfrMutation) &&
    this.biomarkers?.egfrMutation !== "Not recorded" &&
    typeof this.biomarkers?.pdl1Percent === "number" &&
    !Number.isNaN(this.biomarkers?.pdl1Percent) &&
    typeof this.biomarkers?.ecogStatus === "number" &&
    !Number.isNaN(this.biomarkers?.ecogStatus) &&
    Boolean(this.biomarkers?.cancerStage) &&
    this.biomarkers?.cancerStage !== "Not recorded";

  if (this.inclusionChecklist) {
    this.inclusionChecklist.biomarkerVerified = hasCoreBiomarkers;
  }

  const check = validateCohortDiagnosis({
    cohort: this.cohort,
    indication: this.indication,
    biomarkers: this.biomarkers,
  });

  if (!check.valid) {
    return next(new Error(check.reason));
  }

  next();
});

const Candidate =
  mongoose.models.Candidate || mongoose.model("Candidate", candidateSchema);
export default Candidate;