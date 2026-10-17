import mongoose from 'mongoose';

const studySchema = new mongoose.Schema(
  {
    protocolId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    sponsor: {
      type: String,
      required: true,
      trim: true,
    },
    therapeuticArea: {
      type: String,
      required: true,
      enum: ['Oncology', 'Cardiovascular', 'Endocrinology', 'Immunology', 'Neurology'],
    },
    phase: {
      type: String,
      required: true,
      enum: ['Phase I', 'Phase II', 'Phase III', 'Phase IV'],
    },
    recruitmentTarget: {
      type: Number,
      required: true,
      min: 1,
    },
    currentEnrolled: {
      type: Number,
      default: 0,
    },
    criteria: {
      minAge: {
        type: Number,
        default: 18,
      },
      maxAge: {
        type: Number,
        default: 75,
      },
      allowedGenders: {
        type: [String],
        enum: ['Male', 'Female', 'All'],
        default: ['All'],
      },
      inclusionConditions: {
        type: [String],
        required: true,
      },
      exclusionConditions: {
        type: [String],
        default: [],
      },
      labThresholds: [
        {
          biomarker: { type: String, required: true },
          operator: { type: String, enum: ['gt', 'gte', 'lt', 'lte', 'range'], required: true },
          value: { type: Number },
          minValue: { type: Number },
          maxValue: { type: Number },
          unit: { type: String, required: true },
        },
      ],
      excludedMedications: {
        type: [String],
        default: [],
      },
    },
    status: {
      type: String,
      enum: ['Draft', 'Recruiting', 'Active', 'Suspended', 'Completed'],
      default: 'Recruiting',
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Study = mongoose.model('Study', studySchema);
export default Study;