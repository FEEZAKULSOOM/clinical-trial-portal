import crypto from "crypto";
import AuditLog from "../models/AuditLog.js";

export const logAuditEvent = async ({
  operator = "Dr. Sarah Lin",
  operatorRole = "Principal Investigator",
  action,
  targetId,
  previousValue = "N/A",
  newValue,
  reason = "Investigator clinical determination",
}) => {
  const timestamp = new Date().toISOString();
  const payloadToHash = `${timestamp}|${operator}|${action}|${targetId}|${newValue}|${reason}`;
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
    hashDigest,
  });
};