import express from "express";
import {
  getCandidates,
  getCandidateById,
  updateCandidateStatus,
  toggleChecklistCriteria,
  screenAndRegister,
  reassignCohort,
  archiveCandidate,
} from "../controllers/candidateController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Public intake endpoint for candidate pre-qualification
router.post("/screen", screenAndRegister);

// Protected clinical workstation routes
router.get("/", protect, authorize("INVESTIGATOR", "ADMIN", "AUDITOR"), getCandidates);
router.get("/:id", protect, authorize("INVESTIGATOR", "ADMIN", "AUDITOR"), getCandidateById);
router.patch("/:id/status", protect, authorize("INVESTIGATOR", "ADMIN"), updateCandidateStatus);
router.patch("/:id/checklist", protect, authorize("INVESTIGATOR", "ADMIN"), toggleChecklistCriteria);
router.patch("/:id/reassign-cohort", protect, authorize("ADMIN"), reassignCohort);
router.post("/:id/archive", protect, authorize("ADMIN"), archiveCandidate);

export default router;