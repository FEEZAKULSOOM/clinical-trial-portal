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
    },
    operatorRole: {
      type: String,
      default: "Principal Investigator",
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
    hashDigest: {
      type: String,
      required: true,
    },
  },
  { versionKey: false }
);

const AuditLog = mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;