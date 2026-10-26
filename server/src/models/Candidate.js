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
    },
    age: {
      type: Number,
      required: true,
    },
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Male",
    },
    cohort: {
      type: String,
      default: "Cohort B-3",
    },
    indication: {
      type: String,
      default: "Stage II Non-Small Cell Lung Cancer",
    },
    vitals: {
      heartRate: { type: Number, default: 72 },
      temp: { type: String, default: "98.6°F" },
      bp: { type: String, default: "120/80" },
      status: { type: String, default: "Normal" },
    },
    inclusionChecklist: {
      ageVerified: { type: Boolean, default: true },
      biomarkerVerified: { type: Boolean, default: true },
      priorTherapyCompleted: { type: Boolean, default: true },
      noBrainMetastases: { type: Boolean, default: false },
    },
    biomarkers: {
      hba1c: { type: Number, default: 78 },
      glucose: { type: Number, default: 45 },
      egfr: { type: Number, default: 62 },
    },
    status: {
      type: String,
    enum: ["Screening", "Active", "Pending", "Disqualified", "Enrolled", "Archived"],
      default: "Screening",
      index: true,
    },
    lastUpdated: {
      type: String,
      default: "2 hours ago",
    },
  },
  { timestamps: true }
);

const Candidate = mongoose.models.Candidate || mongoose.model("Candidate", candidateSchema);
export default Candidate;