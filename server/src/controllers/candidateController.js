import crypto from "crypto";
import Candidate, { validateCohortDiagnosis } from "../models/Candidate.js";
import SiteConfig from "../models/SiteConfig.js";
import Alert from "../models/Alert.js";
import AuditLog from "../models/AuditLog.js";
import { logAuditEvent } from "../utils/auditLogger.js";

const createAuditDigest = ({
  timestamp,
  operator,
  action,
  targetId,
  previousValue,
  newValue,
  reason,
}) => {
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

const resolveCohortRecord = (config, requestedCohort) => {
  if (!config?.cohorts?.length || !requestedCohort) return null;
  const targetClean = requestedCohort.trim().toLowerCase();

  return config.cohorts.find((c) => {
    const shortName = c.name.split(":")[0].trim().toLowerCase();
    return (
      c.id.toLowerCase() === targetClean ||
      c.name.toLowerCase() === targetClean ||
      shortName === targetClean ||
      targetClean.startsWith(`${shortName}:`)
    );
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
      return res.status(404).json({ success: false, message: "Candidate record not found." });
    }
    res.status(200).json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/candidates/:id/status
export const updateCandidateStatus = async (req, res) => {
  try {
    const { status, reason } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: "Target status is required." });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Enter a reason for this status change.",
      });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate record not found." });
    }

    const previousStatus = candidate.status;
    const resolvedOperator = "Principal Investigator";
    const resolvedRole = req.user?.role || "INVESTIGATOR";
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
        title: "Candidate marked Active",
        detail: `${candidate.patientId} set to Active by ${resolvedOperator}.`,
        patientId: candidate.patientId,
      });
    } else if (status === "Pending") {
      await Alert.create({
        type: "ALERT",
        title: "Candidate placed on hold",
        detail: `${candidate.patientId} set to Pending review by ${resolvedOperator}.`,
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
    const { key, value } = req.body;
    const allowedKeys = [
      "ageVerified",
      "biomarkerVerified",
      "priorTherapyCompleted",
      "noBrainMetastases",
    ];

    if (!allowedKeys.includes(key)) {
      return res.status(400).json({ success: false, message: "Invalid eligibility checklist item." });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate record not found." });
    }

    const prevVal = Boolean(candidate.inclusionChecklist?.[key]);
    const nextVal = typeof value === "boolean" ? value : !prevVal;
    const resolvedOperator = "Principal Investigator";
    const resolvedRole = req.user?.role || "INVESTIGATOR";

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
      reason: "Eligibility checklist updated",
    });

    res.status(200).json({ success: true, data: candidate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/candidates/screen
export const screenAndRegister = async (req, res) => {
  console.log("[AURA-SERVER] [INTAKE] Received screening submission:", req.body?.name);

  try {
    const { name, age, gender, indication, biomarkers, checklist, cohort } = req.body;

    const config = await SiteConfig.findOne();
    if (config?.siteFrozen) {
      return res.status(403).json({
        success: false,
        message: "Site intake is currently paused. New screening entries cannot be submitted.",
      });
    }

    const requestedCohort = cohort || "Cohort B-3: EGFR Targeted (200mg)";
    const matchedCohort = resolveCohortRecord(config, requestedCohort);

    if (matchedCohort) {
      if (matchedCohort.status !== "Recruiting") {
        return res.status(403).json({
          success: false,
          message: `${matchedCohort.name} is currently closed to new entries.`,
        });
      }

      const cohortKey = matchedCohort.name.split(":")[0].trim();
      const activeEnrolledCount = await Candidate.countDocuments({
        cohort: { $in: [cohortKey, matchedCohort.name, matchedCohort.id] },
        status: "Active",
      });

      if (typeof matchedCohort.quota === "number" && activeEnrolledCount >= matchedCohort.quota) {
        return res.status(409).json({
          success: false,
          message: `${cohortKey} has reached its capacity (${matchedCohort.quota}).`,
        });
      }
    }

    const resolvedCohortName = matchedCohort ? matchedCohort.name : requestedCohort;
    const resolvedIndication =
      indication || matchedCohort?.indication || "Stage II Non-Small Cell Lung Cancer (EGFR+)";
    const resolvedBiomarkers = {
      her2Status: biomarkers?.her2Status || "Negative",
      egfrMutation: biomarkers?.egfrMutation || "Yes",
      pdl1Percent: Number(biomarkers?.pdl1Percent ?? 35),
      ecogStatus: Number(biomarkers?.ecogStatus ?? 1),
      cancerStage: biomarkers?.cancerStage || "Stage II",
    };

    const diagnosisCheck = validateCohortDiagnosis({
      cohort: resolvedCohortName,
      indication: resolvedIndication,
      biomarkers: resolvedBiomarkers,
    });

    if (!diagnosisCheck.valid) {
      return res.status(400).json({
        success: false,
        message: diagnosisCheck.reason,
      });
    }

    const lastCandidate = await Candidate.findOne({ patientId: /^#A-\d+$/ })
      .sort({ patientId: -1 })
      .collation({ locale: "en_US", numericOrdering: true });

    let nextNum = 9405;
    if (lastCandidate && lastCandidate.patientId) {
      const parsedNum = parseInt(lastCandidate.patientId.replace("#A-", ""), 10);
      if (!isNaN(parsedNum)) {
        nextNum = parsedNum + 1;
      }
    }

    const generatedId = `#A-${nextNum}`;

    const newCandidate = await Candidate.create({
      patientId: generatedId,
      name: name || "Candidate",
      owner: "Principal Investigator",
      age: Number(age) || 48,
      gender: gender || "Female",
      indication: resolvedIndication,
      cohort: resolvedCohortName,
      vitals: req.body.vitals || {
        heartRate: 72,
        temp: "98.6°F",
        bp: "120/80",
        status: "DEMO DATA - Normal",
      },
      biomarkers: resolvedBiomarkers,
      inclusionChecklist: checklist || {
        ageVerified: true,
        biomarkerVerified: true,
        priorTherapyCompleted: false,
        noBrainMetastases: true,
      },
      status: "Screening",
      lastUpdated: "Just now",
    });

    await Alert.create({
      type: "ALERT",
      title: "New screening submission",
      detail: `${generatedId} submitted for ${newCandidate.cohort}.`,
      patientId: generatedId,
    });

    await logAuditEvent({
      operator: "Principal Investigator",
      operatorRole: "INVESTIGATOR",
      action: "PATIENT_INTAKE",
      targetId: generatedId,
      previousValue: "N/A",
      newValue: "Screening",
      reason: `Screening submitted for ${newCandidate.indication}`,
    });

    return res.status(201).json({ success: true, data: newCandidate });
  } catch (error) {
    console.error("[AURA-SERVER] [INTAKE-FAIL] Insertion error:", error.message);
    return res.status(400).json({ success: false, message: error.message });
  }
};

// PATCH /api/candidates/:id/reassign-cohort
export const reassignCohort = async (req, res) => {
  try {
    const { newCohort, reason } = req.body;
    if (!newCohort) {
      return res.status(400).json({ success: false, message: "Destination cohort is required." });
    }
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Enter a reason for moving this candidate to another cohort.",
      });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate record not found." });
    }

    const config = await SiteConfig.findOne();
    const matchedCohort = resolveCohortRecord(config, newCohort);
    const resolvedNewCohort = matchedCohort ? matchedCohort.name : newCohort;

    if (matchedCohort && matchedCohort.status !== "Recruiting") {
      return res.status(403).json({
        success: false,
        message: `${matchedCohort.name} is currently closed to new assignments.`,
      });
    }

    const diagnosisCheck = validateCohortDiagnosis({
      cohort: resolvedNewCohort,
      indication: candidate.indication,
      biomarkers: candidate.biomarkers,
    });

    if (!diagnosisCheck.valid) {
      return res.status(400).json({
        success: false,
        message: diagnosisCheck.reason,
      });
    }

    const previousCohort = candidate.cohort;
    const resolvedOperator = "Site Administrator";
    const resolvedRole = req.user?.role || "ADMIN";
    const trimmedReason = reason.trim();

    candidate.cohort = resolvedNewCohort;
    candidate.lastUpdated = "Just now";
    await candidate.save();

    const timestamp = new Date();
    const hashDigest = createAuditDigest({
      timestamp,
      operator: resolvedOperator,
      action: "COHORT_REASSIGN",
      targetId: candidate.patientId,
      previousValue: previousCohort,
      newValue: resolvedNewCohort,
      reason: trimmedReason,
    });

    await AuditLog.create({
      operator: resolvedOperator,
      operatorRole: resolvedRole,
      action: "COHORT_REASSIGN",
      targetId: candidate.patientId,
      previousValue: previousCohort,
      newValue: resolvedNewCohort,
      reason: trimmedReason,
      timestamp,
      hashDigest,
    });

    await Alert.create({
      type: "AUDIT",
      title: "Candidate cohort updated",
      detail: `${candidate.patientId} moved from ${previousCohort} to ${resolvedNewCohort}. Reason: ${trimmedReason}`,
      patientId: candidate.patientId,
    });

    res.status(200).json({ success: true, data: candidate });
  } catch (err) {
    console.error("[AURA-SERVER] [REASSIGN-ERR]", err.message);
    res.status(400).json({ success: false, message: err.message });
  }
};

// POST /api/candidates/:id/archive
export const archiveCandidate = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Enter a reason for archiving this candidate.",
      });
    }

    const candidate = await findCandidateByParam(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: "Candidate record not found." });
    }

    const previousStatus = candidate.status;
    const resolvedOperator = "Site Administrator";
    const resolvedRole = req.user?.role || "ADMIN";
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
      title: "Candidate archived",
      detail: `${candidate.patientId} archived. Reason: ${trimmedReason}`,
      patientId: candidate.patientId,
    });

    res.status(200).json({ success: true, message: "Candidate archived.", data: candidate });
  } catch (err) {
    console.error("[AURA-SERVER] [ARCHIVE-ERR]", err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};