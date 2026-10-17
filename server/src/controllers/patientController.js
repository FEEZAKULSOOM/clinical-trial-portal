import Patient from '../models/Patient.js';

// Get all candidates
export const getAllPatients = async (req, res, next) => {
  try {
    const patients = await Patient.find({}).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: patients.length,
      data: patients,
    });
  } catch (error) {
    next(error);
  }
};

// Ingest new candidate EHR record
export const ingestPatientRecord = async (req, res, next) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({
      success: true,
      message: 'EHR profile successfully ingested and tokenized.',
      data: patient,
    });
  } catch (error) {
    next(error);
  }
};