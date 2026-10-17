import 'dotenv/config';
import mongoose from 'mongoose';
import connectDatabase from '../config/db.js';
import Study from '../models/Study.js';
import Patient from '../models/Patient.js';

const seedProtocols = [
  {
    protocolId: 'PROTO-ONCO-2026-X1',
    title: 'Phase II Trial of Targeted Kinase Inhibitor in Advanced Non-Small Cell Lung Carcinoma (NSCLC)',
    sponsor: 'AstraVanguard BioTherapeutics',
    therapeuticArea: 'Oncology',
    phase: 'Phase II',
    recruitmentTarget: 85,
    currentEnrolled: 12,
    criteria: {
      minAge: 21,
      maxAge: 78,
      allowedGenders: ['All'],
      inclusionConditions: ['Non-Small Cell Lung Cancer', 'EGFR Mutation'],
      exclusionConditions: ['Active Brain Metastases', 'Severe Hepatic Impairment'],
      labThresholds: [
        { biomarker: 'eGFR', operator: 'gte', value: 45, unit: 'mL/min/1.73m2' },
        { biomarker: 'ALT', operator: 'lte', value: 80, unit: 'U/L' },
      ],
      excludedMedications: ['Warfarin', 'Rifampin'],
    },
    status: 'Recruiting',
  },
  {
    protocolId: 'PROTO-CARD-2026-C4',
    title: 'Dual SGLT2 and Mineralocorticoid Receptor Antagonist in Heart Failure with Preserved Ejection Fraction (HFpEF)',
    sponsor: 'Novis Health Sciences',
    therapeuticArea: 'Cardiovascular',
    phase: 'Phase III',
    recruitmentTarget: 140,
    currentEnrolled: 48,
    criteria: {
      minAge: 40,
      maxAge: 82,
      allowedGenders: ['All'],
      inclusionConditions: ['Heart Failure', 'Preserved Ejection Fraction'],
      exclusionConditions: ['End-Stage Renal Disease', 'Type 1 Diabetes'],
      labThresholds: [
        { biomarker: 'NT-proBNP', operator: 'gte', value: 300, unit: 'pg/mL' },
        { biomarker: 'Potassium', operator: 'lte', value: 5.2, unit: 'mmol/L' },
      ],
      excludedMedications: ['Spironolactone'],
    },
    status: 'Recruiting',
  },
  {
    protocolId: 'PROTO-ENDO-2026-M8',
    title: 'Evaluation of Next-Generation GLP-1/GIP Co-Agonist in Treatment-Resistant Type 2 Diabetes Mellitus',
    sponsor: 'MerQent Clinical Solutions',
    therapeuticArea: 'Endocrinology',
    phase: 'Phase III',
    recruitmentTarget: 200,
    currentEnrolled: 94,
    criteria: {
      minAge: 25,
      maxAge: 70,
      allowedGenders: ['All'],
      inclusionConditions: ['Type 2 Diabetes Mellitus'],
      exclusionConditions: ['Pancreatitis History', 'Medullary Thyroid Carcinoma'],
      labThresholds: [
        { biomarker: 'HbA1c', operator: 'gte', value: 7.5, unit: '%' },
        { biomarker: 'eGFR', operator: 'gte', value: 30, unit: 'mL/min/1.73m2' },
      ],
      excludedMedications: ['Insulin Glargine'],
    },
    status: 'Recruiting',
  },
];

const seedCandidates = [
  {
    candidateToken: 'CAND-EHR-884910',
    demographics: { age: 58, gender: 'Male', cohortSite: 'Memorial Health Network' },
    diagnoses: [
      { code: 'C34.90', condition: 'Non-Small Cell Lung Cancer', isActive: true },
      { code: 'Z85.118', condition: 'EGFR Mutation', isActive: true },
      { code: 'I10', condition: 'Essential Hypertension', isActive: true },
    ],
    medications: [
      { name: 'Amlodipine', dosage: '5mg', isOngoing: true },
      { name: 'Osimertinib', dosage: '80mg', isOngoing: true },
    ],
    labObservations: [
      { biomarker: 'eGFR', value: 68, unit: 'mL/min/1.73m2' },
      { biomarker: 'ALT', value: 34, unit: 'U/L' },
      { biomarker: 'HbA1c', value: 5.9, unit: '%' },
    ],
    clinicalNotes: 'Patient presents with confirmed EGFR+ stage IIIA NSCLC. Renal clearance and hepatic panels remain within normal ranges. No sign of neurological deficit or cranial metastasis.',
    sourcingStatus: 'Unscreened',
  },
  {
    candidateToken: 'CAND-EHR-512033',
    demographics: { age: 64, gender: 'Female', cohortSite: 'University Academic Medical Center' },
    diagnoses: [
      { code: 'I50.30', condition: 'Heart Failure', isActive: true },
      { code: 'I50.32', condition: 'Preserved Ejection Fraction', isActive: true },
    ],
    medications: [
      { name: 'Furosemide', dosage: '20mg', isOngoing: true },
      { name: 'Metoprolol Succinate', dosage: '50mg', isOngoing: true },
    ],
    labObservations: [
      { biomarker: 'NT-proBNP', value: 580, unit: 'pg/mL' },
      { biomarker: 'Potassium', value: 4.6, unit: 'mmol/L' },
      { biomarker: 'eGFR', value: 52, unit: 'mL/min/1.73m2' },
    ],
    clinicalNotes: 'Mild dyspnea upon moderate exertion. Echocardiogram reveals LVEF of 54% consistent with HFpEF. Electrolytes and serum potassium stable.',
    sourcingStatus: 'Unscreened',
  },
  {
    candidateToken: 'CAND-EHR-109284',
    demographics: { age: 52, gender: 'Male', cohortSite: 'Metro General Hospital' },
    diagnoses: [
      { code: 'E11.9', condition: 'Type 2 Diabetes Mellitus', isActive: true },
      { code: 'E78.5', condition: 'Hyperlipidemia', isActive: true },
    ],
    medications: [
      { name: 'Metformin', dosage: '1000mg', isOngoing: true },
      { name: 'Atorvastatin', dosage: '20mg', isOngoing: true },
    ],
    labObservations: [
      { biomarker: 'HbA1c', value: 8.6, unit: '%' },
      { biomarker: 'eGFR', value: 74, unit: 'mL/min/1.73m2' },
    ],
    clinicalNotes: 'Uncontrolled glycemic profiles despite dual oral metformin therapy. Patient expresses strong interest in emerging peptide trials.',
    sourcingStatus: 'Unscreened',
  },
  {
    candidateToken: 'CAND-EHR-772183',
    demographics: { age: 72, gender: 'Female', cohortSite: 'Pacific Clinical Institute' },
    diagnoses: [
      { code: 'C34.90', condition: 'Non-Small Cell Lung Cancer', isActive: true },
      { code: 'C79.31', condition: 'Active Brain Metastases', isActive: true },
    ],
    medications: [
      { name: 'Dexamethasone', dosage: '4mg', isOngoing: true },
      { name: 'Warfarin', dosage: '5mg', isOngoing: true },
    ],
    labObservations: [
      { biomarker: 'eGFR', value: 40, unit: 'mL/min/1.73m2' },
      { biomarker: 'ALT', value: 92, unit: 'U/L' },
    ],
    clinicalNotes: 'Secondary lesions confirmed via intracranial MRI. Currently receiving anticoagulation and steroid regimen.',
    sourcingStatus: 'Unscreened',
  },
  {
    candidateToken: 'CAND-EHR-993812',
    demographics: { age: 67, gender: 'Male', cohortSite: 'Valley Care Health' },
    diagnoses: [
      { code: 'I50.9', condition: 'Heart Failure', isActive: true },
      { code: 'E10.9', condition: 'Type 1 Diabetes', isActive: true },
    ],
    medications: [
      { name: 'Spironolactone', dosage: '25mg', isOngoing: true },
      { name: 'Insulin Lispro', dosage: 'Sliding Scale', isOngoing: true },
    ],
    labObservations: [
      { biomarker: 'NT-proBNP', value: 410, unit: 'pg/mL' },
      { biomarker: 'Potassium', value: 5.5, unit: 'mmol/L' },
    ],
    clinicalNotes: 'Longstanding juvenile-onset diabetes complicated by cardiac failure symptoms. Serum potassium requires close monitoring.',
    sourcingStatus: 'Unscreened',
  },
];

const executeDatabaseSeed = async () => {
  try {
    console.log('[Seed Engine] Connecting to target database...');
    await connectDatabase();

    console.log('[Seed Engine] Flushing existing collections...');
    await Promise.all([Study.deleteMany({}), Patient.deleteMany({})]);

    console.log('[Seed Engine] Injecting clinical protocols...');
    const insertedStudies = await Study.insertMany(seedProtocols);
    console.log(`✓ Inserted ${insertedStudies.length} clinical trial protocols.`);

    console.log('[Seed Engine] Injecting candidate patient EHR profiles...');
    const insertedPatients = await Patient.insertMany(seedCandidates);
    console.log(`✓ Inserted ${insertedPatients.length} EHR candidate records.`);

    console.log('★ Clinical Database Seeding Complete.');
    process.exit(0);
  } catch (error) {
    console.error(`✗ Seeding Execution Failed: ${error.message}`);
    process.exit(1);
  }
};

executeDatabaseSeed();