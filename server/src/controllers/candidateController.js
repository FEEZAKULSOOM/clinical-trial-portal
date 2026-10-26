import Candidate from "../models/Candidate.js";
import { logAuditEvent } from "../utils/auditLogger.js";
import Alert from "../models/Alert.js";

import crypto from "crypto";
import AuditLog from "../models/AuditLog.js";


// GET /api/candidates
export const getCandidates = async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: candidates.length, data: candidates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/candidates/:id
export const getCandidateById = async (req, res) => {
  try {
    const candidate = await Candidate.findOne({ patientId: req.params.id });
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate dossier not found" });
    }
    res.status(200).json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/candidates/:id/status
export const updateCandidateStatus = async (req, res) => {
  try {
    const { status, reason, operator } = req.body;
    const patientId = decodeURIComponent(req.params.id);
    console.log(`[AURA-SERVER] Updating status for: ${patientId} to ${status}`);

    const candidate = await Candidate.findOne({ patientId });
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found" });
    }

    const previousStatus = candidate.status;
    candidate.status = status;
    candidate.lastUpdated = "Just now";
    await candidate.save();

    await logAuditEvent({
      operator: operator || "Dr. Sarah Lin",
      operatorRole: "Principal Investigator",
      action: "UPDATE_STATUS",
      targetId: candidate.patientId,
      previousValue: previousStatus,
      newValue: status,
      reason: reason || "Manual protocol review gate",
    });
if (status === "Active") {
      await Alert.create({
        type: "AUDIT",
        title: "Subject Enrolled in Phase II",
        detail: `${candidate.patientId} granted protocol clearance by ${operator || "Dr. Sarah Lin"}.`,
        patientId: candidate.patientId,
      });
    } else if (status === "Pending") {
      await Alert.create({
        type: "ALERT",
        title: "Subject Placed on Hold",
        detail: `${candidate.patientId} placed on hold pending secondary safety review.`,
        patientId: candidate.patientId,
      });
    }
    res.status(200).json({ success: true, data: candidate });
  } catch (error) {
    console.error("[AURA-SERVER] Status update failure:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/candidates/:id/checklist
export const toggleChecklistCriteria = async (req, res) => {
  try {
    const { key, value, operator } = req.body;
    const candidate = await Candidate.findOne({ patientId: req.params.id });

    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found" });
    }

    const prevVal = candidate.inclusionChecklist[key];
    candidate.inclusionChecklist[key] = value;
    candidate.lastUpdated = "Just now";
    await candidate.save();

    await logAuditEvent({
      operator: operator || "Dr. Sarah Lin",
      operatorRole: "Clinical Research Coordinator",
      action: "CHECKLIST_TOGGLE",
      targetId: candidate.patientId,
      previousValue: `${key}:${prevVal}`,
      newValue: `${key}:${value}`,
      reason: "Clinical checklist verification",
    });

    res.status(200).json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/candidates/screen
// POST /api/candidates/screen
export const screenAndRegister = async (req, res) => {
  console.log("[AURA-SERVER] [INTAKE] Received pre-qualification submission:", req.body?.name);

  try {
    const { name, age, gender, indication, biomarkers, checklist } = req.body;

    // Find the candidate with the highest #A-XXXX numeric patientId
    const lastCandidate = await Candidate.findOne({ patientId: /^#A-\d+$/ })
      .sort({ patientId: -1 })
      .collation({ locale: "en_US", numericOrdering: true });

    let nextNum = 9407; // Safe starting increment above baseline seeds
    if (lastCandidate && lastCandidate.patientId) {
      const parsedNum = parseInt(lastCandidate.patientId.replace("#A-", ""), 10);
      if (!isNaN(parsedNum)) {
        nextNum = parsedNum + 1;
      }
    }

    const generatedId = `#A-${nextNum}`;
    console.log(`[AURA-SERVER] [INTAKE] Generated collision-free ID: ${generatedId}`);

    const newCandidate = await Candidate.create({
      patientId: generatedId,
      name: name || "Anonymous Candidate",
      age: Number(age) || 45,
      gender: gender || "Other",
      indication: indication || "Stage II Non-Small Cell Lung Cancer",
      cohort: req.body.cohort || "Cohort B-3",
      vitals: req.body.vitals || {
        heartRate: 72,
        temp: "98.6°F",
        bp: "120/80",
        status: "Normal",
      },
      biomarkers: biomarkers || { hba1c: 65, glucose: 50, egfr: 70 },
      inclusionChecklist: checklist || {
        ageVerified: true,
        biomarkerVerified: true,
        priorTherapyCompleted: false,
        noBrainMetastases: true,
      },
      status: "Screening",
      lastUpdated: "Just now",
    });
    // Automatic Clinical Safety & Intake Alert Generation
    const glucoseVal = Number(newCandidate.biomarkers?.glucose) || 0;
    const egfrVal = Number(newCandidate.biomarkers?.egfr) || 0;

    if (glucoseVal > 130 || egfrVal < 40) {
      await Alert.create({
        type: "SAFETY",
        title: "Biomarker Anomaly Triggered",
        detail: `Subject ${generatedId} logged abnormal readings (Glucose: ${glucoseVal} mg/dL, EGFR: ${egfrVal}).`,
        patientId: generatedId,
      });
      console.log(`[AURA-SERVER] [ALERT-GEN] Safety anomaly alert created for ${generatedId}`);
    } else {
      await Alert.create({
        type: "ALERT",
        title: "New Pre-Screening Registered",
        detail: `Subject ${generatedId} completed intake criteria for ${newCandidate.cohort}.`,
        patientId: generatedId,
      });
    }

    console.log(`[AURA-SERVER] [INTAKE] Stored record in Atlas for ID: ${generatedId}`);

    // Commit 21 CFR Part 11 Audit entry
    await logAuditEvent({
      operator: "SYSTEM_PRESCREENER",
      operatorRole: "Automated Screening Engine",
      action: "PATIENT_INTAKE",
      targetId: generatedId,
      previousValue: "N/A",
      newValue: "Screening",
      reason: `Patient self-qualification registered for ${newCandidate.indication}`,
    });

    console.log(`[AURA-SERVER] [AUDIT] Hashed genesis event committed to audit ledger.`);

    return res.status(201).json({ success: true, data: newCandidate });
  } catch (error) {
    console.error("[AURA-SERVER] [INTAKE-FAIL] Insertion error:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};




// PATCH /api/candidates/:id/reassign-cohort
export const reassignCohort = async (req, res) => {
  try {
    const rawParam = req.params.id || req.params.patientId || "";
    // Decode in case it arrived as %23A-9405
    const decodedId = decodeURIComponent(rawParam).trim();
    // Normalize with and without '#'
    const cleanId = decodedId.replace(/^#/, "");
    const withHash = `#${cleanId}`;

    const { newCohort, operator, operatorRole, reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "21 CFR Part 11 violation: Mandatory regulatory reason required.",
      });
    }

    // Search across patientId (#A-9405, A-9405, rawParam) or MongoDB _id
    const candidate = await Candidate.findOne({
      $or: [
        { patientId: decodedId },
        { patientId: withHash },
        { patientId: cleanId },
        { patientId: rawParam },
      ],
    });

    if (!candidate) {
      console.warn(`[AURA-SERVER] Reassign target not found. Looked for: [${decodedId}, ${withHash}, ${cleanId}]`);
      return res.status(404).json({ success: false, message: "Candidate not found." });
    }

    const previousCohort = candidate.cohort;
    candidate.cohort = newCohort;
    candidate.lastUpdated = "Just now";
    await candidate.save();

    // 21 CFR Part 11 Cryptographic Audit Log
    const timestamp = new Date();
    const payloadString = `${timestamp.toISOString()}|${operator || "Marcus Thorne"}|COHORT_REASSIGN|${candidate.patientId}|${previousCohort}|${newCohort}`;
    const hashDigest = crypto.createHash("sha256").update(payloadString).digest("hex");

    await AuditLog.create({
      operator: operator || "Marcus Thorne",
      operatorRole: operatorRole || "Site Administrator",
      action: "COHORT_REASSIGN",
      targetId: candidate.patientId,
      previousValue: previousCohort,
      newValue: newCohort,
      reason: reason.trim(),
      timestamp,
      hashDigest,
    });

    // Alert record for notification stream
    await Alert.create({
      type: "AUDIT",
      title: "Subject Cohort Reassigned",
      detail: `Subject ${candidate.patientId} reassigned from ${previousCohort} to ${newCohort}. Reason: ${reason}`,
      patientId: candidate.patientId,
    });

    console.log(`[AURA-SERVER] [REASSIGN] ${candidate.patientId} moved from ${previousCohort} -> ${newCohort}`);
    res.status(200).json({ success: true, data: candidate });
  } catch (err) {
    console.error("[AURA-SERVER] [REASSIGN-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/candidates/:id/archive
export const archiveCandidate = async (req, res) => {
  try {
    const rawParam = req.params.id || req.params.patientId || "";
    const decodedId = decodeURIComponent(rawParam).trim();
    const cleanId = decodedId.replace(/^#/, "");
    const withHash = `#${cleanId}`;

    const { operator, operatorRole, reason } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "21 CFR Part 11 violation: An archival justification reason is strictly mandatory.",
      });
    }

    const candidate = await Candidate.findOne({
      $or: [
        { patientId: decodedId },
        { patientId: withHash },
        { patientId: cleanId },
        { patientId: rawParam },
      ],
    });

    if (!candidate) {
      console.warn(`[AURA-SERVER] Archive target not found. Looked for: [${decodedId}, ${withHash}]`);
      return res.status(404).json({ success: false, message: "Candidate not found." });
    }

    const previousStatus = candidate.status;
    candidate.status = "Archived";
    candidate.lastUpdated = "Archived";
    await candidate.save();

    const timestamp = new Date();
    const payloadString = `${timestamp.toISOString()}|${operator || "Marcus Thorne"}|SUBJECT_ARCHIVE|${candidate.patientId}|${previousStatus}|Archived`;
    const hashDigest = crypto.createHash("sha256").update(payloadString).digest("hex");

    await AuditLog.create({
      operator: operator || "Marcus Thorne",
      operatorRole: operatorRole || "Site Administrator",
      action: "SUBJECT_ARCHIVE",
      targetId: candidate.patientId,
      previousValue: previousStatus,
      newValue: "Archived",
      reason: reason.trim(),
      timestamp,
      hashDigest,
    });

    await Alert.create({
      type: "SAFETY",
      title: "Subject Archived / Withdrawn",
      detail: `${candidate.patientId} archived from active protocol arms. Reason: ${reason}`,
      patientId: candidate.patientId,
    });

    console.log(`[AURA-SERVER] [ARCHIVE] ${candidate.patientId} successfully archived.`);
    res.status(200).json({ success: true, message: "Subject archived under regulatory log.", data: candidate });
  } catch (err) {
    console.error("[AURA-SERVER] [ARCHIVE-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};