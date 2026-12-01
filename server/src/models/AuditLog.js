import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    timestamp: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
    operator: {
      type: String,
      required: true,
      default: "Principal Investigator",
    },
    operatorRole: {
      type: String,
      enum: ["INVESTIGATOR", "ADMIN", "AUDITOR", "SYSTEM"],
      default: "INVESTIGATOR",
    },
    action: {
      type: String,
      required: true,
    },
    targetId: {
      type: String,
      required: true,
      index: true,
    },
    previousValue: {
      type: String,
      default: "N/A",
    },
    newValue: {
      type: String,
      required: true,
    },
    reason: {
      type: String,
      required: true,
    },
    prevHash: {
      type: String,
      default: "GENESIS",
    },
    hashDigest: {
      type: String,
      required: true,
    },
  },
  { versionKey: false }
);

const AuditLog = mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;