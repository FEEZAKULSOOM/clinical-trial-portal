import Study from '../models/Study.js';
import Patient from '../models/Patient.js';
import { evaluatePatientEligibility } from '../services/matchingService.js';

// Retrieve all clinical trials
export const getAllStudies = async (req, res, next) => {
  try {
    const { status, therapeuticArea } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (therapeuticArea) filter.therapeuticArea = therapeuticArea;

    const studies = await Study.find(filter).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: studies.length,
      data: studies,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve study by protocol ID or MongoDB ID
export const getStudyById = async (req, res, next) => {
  try {
    const study = await Study.findById(req.params.id);
    if (!study) {
      return res.status(404).json({ success: false, error: 'Clinical protocol not found.' });
    }
    res.status(200).json({ success: true, data: study });
  } catch (error) {
    next(error);
  }
};

// Create new study protocol
export const createStudy = async (req, res, next) => {
  try {
    const study = await Study.create(req.body);
    res.status(201).json({ success: true, data: study });
  } catch (error) {
    next(error);
  }
};

// Execute matching scan against all candidate patient records
export const getMatchedPatientsForStudy = async (req, res, next) => {
  try {
    const study = await Study.findById(req.params.id);
    if (!study) {
      return res.status(404).json({ success: false, error: 'Target clinical protocol not found.' });
    }

    const patients = await Patient.find({});
    const evaluatedResults = patients.map((patient) => evaluatePatientEligibility(patient, study));

    // Sort descending: highest eligibility score first
    evaluatedResults.sort((a, b) => b.eligibilityScore - a.eligibilityScore);

    res.status(200).json({
      success: true,
      protocolId: study.protocolId,
      studyTitle: study.title,
      totalCandidatesScanned: patients.length,
      eligibleCandidatesCount: evaluatedResults.filter((r) => r.isEligible).length,
      matches: evaluatedResults,
    });
  } catch (error) {
    next(error);
  }
};