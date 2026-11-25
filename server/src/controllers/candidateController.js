import crypto from "crypto";
import Candidate from "../models/Candidate.js";
import SiteConfig from "../models/SiteConfig.js";
import Alert from "../models/Alert.js";
import AuditLog from "../models/AuditLog.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const createAuditDigest = ({ timestamp, operator, action, targetId, previousValue, newValue, reason }) => {
  const payload = `${timestamp.toISOString()}|${operator}|${action}|${targetId}|${previousValue}|${newValue}|${reason}`;
  return crypto.createHash("sha256").update(payload).digest("hex");
};

const findCandidateByParam = async (rawId) => {
  const decodedId = decodeURIComponent(rawId || "").trim();
  const cleanId = decodedId.replace(/^#/, "");
  const withHash = `#${cleanId}`;

  return Candidate.findOne({
    $or: [
      { patientId: decodedId },
      { patientId: withHash },
      { patientId: cleanId },
      { patientId: rawId },
    ],
  });
};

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
    const candidate = await findCandidateByParam(req.params.id);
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
    const { status, reason, operator, operatorRole } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: "Target status is required." });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "21 CFR Part 11 violation: Mandatory justification reason required.",
      });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found" });
    }

    const previousStatus = candidate.status;
    const resolvedOperator = req.user?.name || operator || "Dr. Sarah Lin";
    const resolvedRole = req.user?.role || operatorRole || "Principal Investigator";
    const trimmedReason = reason.trim();

    candidate.status = status;
    candidate.lastUpdated = "Just now";
    await candidate.save();

    await logAuditEvent({
      operator: resolvedOperator,
      operatorRole: resolvedRole,
      action: "UPDATE_STATUS",
      targetId: candidate.patientId,
      previousValue: previousStatus,
      newValue: status,
      reason: trimmedReason,
    });

    if (status === "Active") {
      await Alert.create({
        type: "AUDIT",
        title: "Subject Enrolled in Phase II",
        detail: `${candidate.patientId} granted protocol clearance by ${resolvedOperator}.`,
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
    const { key, value, operator, operatorRole } = req.body;
    const allowedKeys = [
      "ageVerified",
      "biomarkerVerified",
      "priorTherapyCompleted",
      "noBrainMetastases",
    ];

    if (!allowedKeys.includes(key)) {
      return res.status(400).json({ success: false, message: "Invalid checklist criterion key." });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found" });
    }

    const prevVal = Boolean(candidate.inclusionChecklist?.[key]);
    const nextVal = typeof value === "boolean" ? value : !prevVal;
    const resolvedOperator = req.user?.name || operator || "Dr. Sarah Lin";
    const resolvedRole = req.user?.role || operatorRole || "Clinical Research Coordinator";

    candidate.inclusionChecklist[key] = nextVal;
    candidate.lastUpdated = "Just now";
    await candidate.save();

    await logAuditEvent({
      operator: resolvedOperator,
      operatorRole: resolvedRole,
      action: "CHECKLIST_TOGGLE",
      targetId: candidate.patientId,
      previousValue: `${key}:${prevVal}`,
      newValue: `${key}:${nextVal}`,
      reason: "Clinical checklist verification",
    });

    res.status(200).json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/candidates/screen
export const screenAndRegister = async (req, res) => {
  console.log("[AURA-SERVER] [INTAKE] Received pre-qualification submission:", req.body?.name);

  try {
    const { name, age, gender, indication, biomarkers, checklist, cohort } = req.body;

    // 1. Enforce site-wide freeze and cohort lock/quota rules on the server
    const config = await SiteConfig.findOne();
    if (config?.siteFrozen) {
      return res.status(403).json({
        success: false,
        message: "Site-wide recruitment freeze is active. New candidate intake is locked.",
      });
    }

    const requestedCohort = cohort || "Cohort B-3";
    const matchedCohort = config?.cohorts?.find((c) => {
      const shortName = c.name.split(":")[0].trim();
      return c.id === requestedCohort || c.name === requestedCohort || shortName === requestedCohort;
    });

    if (matchedCohort) {
      if (matchedCohort.status !== "Recruiting") {
        return res.status(403).json({
          success: false,
          message: `${matchedCohort.name} is currently ${matchedCohort.status}. Intake is locked.`,
        });
      }

      const cohortKey = matchedCohort.name.split(":")[0].trim();
      const activeEnrolledCount = await Candidate.countDocuments({
        cohort: { $in: [cohortKey, matchedCohort.name, matchedCohort.id] },
        status: { $in: ["Active", "Enrolled"] },
      });

      if (typeof matchedCohort.quota === "number" && activeEnrolledCount >= matchedCohort.quota) {
        return res.status(409).json({
          success: false,
          message: `${cohortKey} has reached its enrollment quota (${matchedCohort.quota}).`,
        });
      }
    }

    // 2. Find highest #A-XXXX numeric patientId
    const lastCandidate = await Candidate.findOne({ patientId: /^#A-\d+$/ })
      .sort({ patientId: -1 })
      .collation({ locale: "en_US", numericOrdering: true });

    let nextNum = 9407;
    if (lastCandidate && lastCandidate.patientId) {
      const parsedNum = parseInt(lastCandidate.patientId.replace("#A-", ""), 10);
      if (!isNaN(parsedNum)) {
        nextNum = parsedNum + 1;
      }
    }

    const generatedId = `#A-${nextNum}`;
    const resolvedCohortName = matchedCohort ? matchedCohort.name.split(":")[0].trim() : requestedCohort;

    const newCandidate = await Candidate.create({
      patientId: generatedId,
      name: name || "Anonymous Candidate",
      age: Number(age) || 45,
      gender: gender || "Other",
      indication: indication || matchedCohort?.indication || "Stage II Non-Small Cell Lung Cancer",
      cohort: resolvedCohortName,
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

    const glucoseVal = Number(newCandidate.biomarkers?.glucose) || 0;
    const egfrVal = Number(newCandidate.biomarkers?.egfr) || 0;

    if (glucoseVal > 130 || egfrVal < 40) {
      await Alert.create({
        type: "SAFETY",
        title: "Biomarker Anomaly Triggered",
        detail: `Subject ${generatedId} logged abnormal readings (Glucose: ${glucoseVal} mg/dL, EGFR: ${egfrVal}).`,
        patientId: generatedId,
      });
    } else {
      await Alert.create({
        type: "ALERT",
        title: "New Pre-Screening Registered",
        detail: `Subject ${generatedId} completed intake criteria for ${newCandidate.cohort}.`,
        patientId: generatedId,
      });
    }

    await logAuditEvent({
      operator: "SYSTEM_PRESCREENER",
      operatorRole: "Automated Screening Engine",
      action: "PATIENT_INTAKE",
      targetId: generatedId,
      previousValue: "N/A",
      newValue: "Screening",
      reason: `Patient self-qualification registered for ${newCandidate.indication}`,
    });

    return res.status(201).json({ success: true, data: newCandidate });
  } catch (error) {
    console.error("[AURA-SERVER] [INTAKE-FAIL] Insertion error:", error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/candidates/:id/reassign-cohort
export const reassignCohort = async (req, res) => {
  try {
    const { newCohort, operator, operatorRole, reason } = req.body;
    if (!newCohort) {
      return res.status(400).json({ success: false, message: "Destination cohort is required." });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "21 CFR Part 11 violation: Mandatory regulatory reason required.",
      });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found." });
    }

    const previousCohort = candidate.cohort;
    const resolvedOperator = req.user?.name || operator || "Marcus Thorne";
    const resolvedRole = req.user?.role || operatorRole || "Site Administrator";
    const trimmedReason = reason.trim();

    candidate.cohort = newCohort;
    candidate.lastUpdated = "Just now";
    await candidate.save();

    const timestamp = new Date();
    const hashDigest = createAuditDigest({
      timestamp,
      operator: resolvedOperator,
      action: "COHORT_REASSIGN",
      targetId: candidate.patientId,
      previousValue: previousCohort,
      newValue: newCohort,
      reason: trimmedReason,
    });

    await AuditLog.create({
      operator: resolvedOperator,
      operatorRole: resolvedRole,
      action: "COHORT_REASSIGN",
      targetId: candidate.patientId,
      previousValue: previousCohort,
      newValue: newCohort,
      reason: trimmedReason,
      timestamp,
      hashDigest,
    });

    await Alert.create({
      type: "AUDIT",
      title: "Subject Cohort Reassigned",
      detail: `Subject ${candidate.patientId} reassigned from ${previousCohort} to ${newCohort}. Reason: ${trimmedReason}`,
      patientId: candidate.patientId,
    });

    res.status(200).json({ success: true, data: candidate });
  } catch (err) {
    console.error("[AURA-SERVER] [REASSIGN-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/candidates/:id/archive
export const archiveCandidate = async (req, res) => {
  try {
    const { operator, operatorRole, reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "21 CFR Part 11 violation: An archival justification reason is strictly mandatory.",
      });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate not found." });
    }

    const previousStatus = candidate.status;
    const resolvedOperator = req.user?.name || operator || "Marcus Thorne";
    const resolvedRole = req.user?.role || operatorRole || "Site Administrator";
    const trimmedReason = reason.trim();

    candidate.status = "Archived";
    candidate.lastUpdated = "Archived";
    await candidate.save();

    const timestamp = new Date();
    const hashDigest = createAuditDigest({
      timestamp,
      operator: resolvedOperator,
      action: "SUBJECT_ARCHIVE",
      targetId: candidate.patientId,
      previousValue: previousStatus,
      newValue: "Archived",
      reason: trimmedReason,
    });

    await AuditLog.create({
      operator: resolvedOperator,
      operatorRole: resolvedRole,
      action: "SUBJECT_ARCHIVE",
      targetId: candidate.patientId,
      previousValue: previousStatus,
      newValue: "Archived",
      reason: trimmedReason,
      timestamp,
      hashDigest,
    });

    await Alert.create({
      type: "SAFETY",
      title: "Subject Archived / Withdrawn",
      detail: `${candidate.patientId} archived from active protocol arms. Reason: ${trimmedReason}`,
      patientId: candidate.patientId,
    });

    res.status(200).json({ success: true, message: "Subject archived under regulatory log.", data: candidate });
  } catch (err) {
    console.error("[AURA-SERVER] [ARCHIVE-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};