import mongoose from "mongoose";
import dotenv from "dotenv";
import crypto from "crypto";

dotenv.config();

import Candidate from "./src/models/Candidate.js";
import AuditLog from "./src/models/AuditLog.js";
import dns from "dns";

// Fix Node.js Windows SRV DNS resolution for MongoDB Atlas
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const initialCandidates = [
  {
    patientId: "#A-9402",
    name: "Marcus Vance",
    age: 54,
    gender: "Male",
    cohort: "Cohort B-3",
    indication: "Stage II Non-Small Cell Lung Cancer",
    vitals: { heartRate: 72, temp: "98.6°F", bp: "120/80", status: "Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: true,
      noBrainMetastases: false,
    },
    biomarkers: { hba1c: 78, glucose: 45, egfr: 62 },
    status: "Screening",
    lastUpdated: "2 hours ago",
  },
  {
    patientId: "#A-9401",
    name: "Marcus Vance",
    age: 61,
    gender: "Male",
    cohort: "Cohort B-3",
    indication: "Stage II Non-Small Cell Lung Cancer",
    vitals: { heartRate: 68, temp: "98.4°F", bp: "118/78", status: "Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: true,
      noBrainMetastases: true,
    },
    biomarkers: { hba1c: 82, glucose: 50, egfr: 88 },
    status: "Active",
    lastUpdated: "2 hours ago",
  },
  {
    patientId: "#A-9404",
    name: "Cohort Betin",
    age: 48,
    gender: "Female",
    cohort: "Cohort B-2",
    indication: "HER2+ Invasive Ductal Carcinoma",
    vitals: { heartRate: 75, temp: "98.9°F", bp: "122/80", status: "Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: false,
      priorTherapyCompleted: true,
      noBrainMetastases: true,
    },
    biomarkers: { hba1c: 65, glucose: 42, egfr: 40 },
    status: "Pending",
    lastUpdated: "2 hours ago",
  },
  {
    patientId: "#A-9406",
    name: "Marcus Vance",
    age: 58,
    gender: "Male",
    cohort: "Cohort B-3",
    indication: "Advanced Metastatic Melanoma",
    vitals: { heartRate: 80, temp: "98.7°F", bp: "128/84", status: "Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: false,
      noBrainMetastases: false,
    },
    biomarkers: { hba1c: 70, glucose: 48, egfr: 65 },
    status: "Pending",
    lastUpdated: "2 hours ago",
  },
];

async function seed() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is undefined. Check server/.env file.");
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("[SEED] Connected to DB.");

    await Candidate.deleteMany({});
    await AuditLog.deleteMany({});
    console.log("[SEED] Cleared previous candidates and audit logs.");

    await Candidate.insertMany(initialCandidates);
    console.log("[SEED] Seeded 4 clinical baseline candidates.");

    const timestamp = new Date().toISOString();
    const rawPayload = `${timestamp}|SYSTEM|GENESIS_SEED|ALL|INITIAL_DB|Initial clinical baseline seeded`;
    const hashDigest = crypto.createHash("sha256").update(rawPayload).digest("hex");

    await AuditLog.create({
      timestamp,
      operator: "Hamza (Senior Eng)",
      operatorRole: "Principal Systems Architect",
      action: "GENESIS_SEED",
      targetId: "SYSTEM",
      previousValue: "EMPTY",
      newValue: "SEEDED_4_RECORDS",
      reason: "Initial clinical staging environment setup",
      hashDigest,
    });

    console.log("[SEED] Created genesis 21 CFR Part 11 audit record.");
    console.log("[SEED] Seeding successful.");
    process.exit(0);
  } catch (error) {
    console.error("[SEED ERROR]", error);
    process.exit(1);
  }
}

seed();