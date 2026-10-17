import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    candidateToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    demographics: {
      age: { type: Number, required: true, min: 0, max: 120 },
      gender: { type: String, required: true, enum: ['Male', 'Female', 'Non-Binary', 'Undisclosed'] },
      cohortSite: { type: String, required: true },
    },
    diagnoses: [
      {
        code: { type: String, required: true }, // e.g., ICD-10 standard
        condition: { type: String, required: true, trim: true },
        diagnosedAt: { type: Date, default: Date.now },
        isActive: { type: Boolean, default: true },
      },
    ],
    medications: [
      {
        name: { type: String, required: true, trim: true },
        dosage: { type: String },
        isOngoing: { type: Boolean, default: true },
      },
    ],
    labObservations: [
      {
        biomarker: { type: String, required: true, trim: true },
        value: { type: Number, required: true },
        unit: { type: String, required: true },
        observedAt: { type: Date, default: Date.now },
      },
    ],
    clinicalNotes: {
      type: String,
      default: '',
    },
    sourcingStatus: {
      type: String,
      enum: ['Unscreened', 'Potential Match', 'Eligible', 'Contacted', 'Enrolled', 'Excluded'],
      default: 'Unscreened',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// High-speed compound search index
patientSchema.index({ 'demographics.age': 1, 'demographics.gender': 1 });

const Patient = mongoose.model('Patient', patientSchema);
export default Patient;