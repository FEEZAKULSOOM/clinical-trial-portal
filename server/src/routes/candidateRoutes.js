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

const router = express.Router();

// Collection routes
router.get("/", getCandidates);
router.post("/screen", screenAndRegister);

// Subject parameterized routes
router.get("/:id", getCandidateById);
router.patch("/:id/status", updateCandidateStatus);
router.patch("/:id/checklist", toggleChecklistCriteria);
router.patch("/:id/reassign-cohort", reassignCohort);
router.post("/:id/archive", archiveCandidate);

export default router;