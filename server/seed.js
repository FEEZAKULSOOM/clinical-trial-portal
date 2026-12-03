import mongoose from "mongoose";
import dotenv from "dotenv";
import crypto from "crypto";
import dns from "dns";

dotenv.config();

import Candidate from "./src/models/Candidate.js";
import SiteConfig from "./src/models/SiteConfig.js";
import AuditLog from "./src/models/AuditLog.js";

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const initialCandidates = [
  {
    patientId: "#A-9401",
    name: "Candidate #001",
    owner: "Principal Investigator",
    age: 48,
    gender: "Female",
    cohort: "Cohort B-1: Solid Tumors (50mg)",
    indication: "HER2+ Invasive Ductal Carcinoma (Solid Tumor)",
    vitals: { heartRate: 75, temp: "98.9°F", bp: "122/80", status: "DEMO DATA - Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: true,
      noBrainMetastases: true,
    },
    biomarkers: {
      her2Status: "Positive",
      egfrMutation: "No",
      pdl1Percent: 35,
      ecogStatus: 1,
      cancerStage: "Stage III",
    },
    status: "Pending",
    lastUpdated: "2 hours ago",
  },
  {
    patientId: "#A-9402",
    name: "Candidate #002",
    owner: "Principal Investigator",
    age: 58,
    gender: "Male",
    cohort: "Cohort B-2: Metastatic Melanoma (100mg)",
    indication: "Advanced Metastatic Melanoma",
    vitals: { heartRate: 74, temp: "98.6°F", bp: "120/78", status: "DEMO DATA - Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: true,
      noBrainMetastases: true,
    },
    biomarkers: {
      her2Status: "Negative",
      egfrMutation: "No",
      pdl1Percent: 60,
      ecogStatus: 1,
      cancerStage: "Stage IV",
    },
    status: "Screening",
    lastUpdated: "2 hours ago",
  },
  {
    patientId: "#A-9403",
    name: "Candidate #003",
    owner: "Principal Investigator",
    age: 61,
    gender: "Male",
    cohort: "Cohort B-3: EGFR Targeted (200mg)",
    indication: "Stage II Non-Small Cell Lung Cancer (EGFR+)",
    vitals: { heartRate: 68, temp: "98.4°F", bp: "118/78", status: "DEMO DATA - Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: true,
      noBrainMetastases: true,
    },
    biomarkers: {
      her2Status: "Negative",
      egfrMutation: "Yes",
      pdl1Percent: 45,
      ecogStatus: 0,
      cancerStage: "Stage II",
    },
    status: "Active",
    lastUpdated: "2 hours ago",
  },
  {
    patientId: "#A-9404",
    name: "Candidate #004",
    owner: "Principal Investigator",
    age: 54,
    gender: "Male",
    cohort: "Cohort B-3: EGFR Targeted (200mg)",
    indication: "Stage III Non-Small Cell Lung Cancer (EGFR+)",
    vitals: { heartRate: 72, temp: "98.6°F", bp: "120/80", status: "DEMO DATA - Normal" },
    inclusionChecklist: {
      ageVerified: true,
      biomarkerVerified: true,
      priorTherapyCompleted: false,
      noBrainMetastases: false,
    },
    biomarkers: {
      her2Status: "Negative",
      egfrMutation: "Yes",
      pdl1Percent: 15,
      ecogStatus: 1,
      cancerStage: "Stage III",
    },
    status: "Screening",
    lastUpdated: "2 hours ago",
  },
];

async function seed() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is undefined. Check your .env file.");
    }
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("[SEED] Connected to database.");

    await Candidate.deleteMany({});
    await SiteConfig.deleteMany({});
    await AuditLog.deleteMany({});

    await SiteConfig.create({
      siteId: "US-MA-001",
      protocolId: "AURA-2026-ONC",
      enforce21CFR11: false,
      siteFrozen: false,
    });

    for (const item of initialCandidates) {
      await Candidate.create(item);
    }

    const timestamp = new Date().toISOString();
    const rawPayload = `${timestamp}|SYSTEM|GENESIS_SEED|ALL|EMPTY|Initial baseline seeded`;
    const hashDigest = crypto.createHash("sha256").update(rawPayload).digest("hex");

    await AuditLog.create({
      timestamp,
      operator: "System Seed (Site US-MA-001)",
      operatorRole: "SYSTEM",
      action: "GENESIS_SEED",
      targetId: "SYSTEM",
      previousValue: "EMPTY",
      newValue: "SEEDED_4_RECORDS",
      reason: "Initial baseline demo data seeded for study",
      hashDigest,
    });

    console.log("[SEED] Completed seeding 4 oncology candidates & SiteConfig.");
    process.exit(0);
  } catch (error) {
    console.error("[SEED ERROR]", error);
    process.exit(1);
  }
}

seed();