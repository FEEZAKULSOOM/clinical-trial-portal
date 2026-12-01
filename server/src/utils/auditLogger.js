import crypto from "crypto";
import AuditLog from "../models/AuditLog.js";

export const logAuditEvent = async ({
  operator = "Principal Investigator",
  operatorRole = "INVESTIGATOR",
  action,
  targetId,
  previousValue = "N/A",
  newValue,
  reason = "Protocol review action",
}) => {
  const timestamp = new Date().toISOString();
  const latestLog = await AuditLog.findOne().sort({ _id: -1 }).lean();
  const prevHash = latestLog?.hashDigest || "GENESIS";

  const payloadToHash = `${prevHash}|${timestamp}|${operator}|${operatorRole}|${action}|${targetId}|${String(
    previousValue
  )}|${String(newValue)}|${reason}`;
  const hashDigest = crypto.createHash("sha256").update(payloadToHash).digest("hex");

  return await AuditLog.create({
    timestamp,
    operator,
    operatorRole,
    action,
    targetId,
    previousValue: String(previousValue),
    newValue: String(newValue),
    reason,
    prevHash,
    hashDigest,
  });
};