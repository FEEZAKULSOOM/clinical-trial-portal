import crypto from "crypto";
import AuditLog from "../models/AuditLog.js";

const computeChainedDigest = (entry, prevHash) => {
  const isoTimestamp = new Date(entry.timestamp).toISOString();
  const payload = `${prevHash}|${isoTimestamp}|${entry.operator}|${
    entry.operatorRole || "INVESTIGATOR"
  }|${entry.action}|${entry.targetId}|${String(entry.previousValue ?? "N/A")}|${String(
    entry.newValue
  )}|${entry.reason}`;
  return crypto.createHash("sha256").update(payload).digest("hex");
};

// GET /api/audit/verify (and mounted under /api/audit-logs/verify if needed)
export const verifyAuditChain = async (req, res) => {
  console.log("[AURA-BACKEND] [AUDIT-VERIFY] Verifying SHA-256 audit hash chain...");

  try {
    const logs = await AuditLog.find().sort({ _id: 1 }).lean();

    if (!logs || logs.length === 0) {
      return res.status(200).json({
        success: true,
        valid: true,
        count: 0,
        message: "Chain verified: 0 entries",
      });
    }

    let expectedPrevHash = "GENESIS";

    for (let i = 0; i < logs.length; i += 1) {
      const entry = logs[i];
      const storedPrevHash = entry.prevHash || "GENESIS";

      if (storedPrevHash !== expectedPrevHash) {
        return res.status(409).json({
          success: false,
          valid: false,
          count: logs.length,
          brokenIndex: i,
          entryId: String(entry._id),
          targetId: entry.targetId,
          message: `Chain verification failed at entry ${i} (${entry.targetId}): prevHash mismatch.`,
        });
      }

      const recomputedDigest = computeChainedDigest(entry, storedPrevHash);
      if (recomputedDigest !== entry.hashDigest) {
        return res.status(409).json({
          success: false,
          valid: false,
          count: logs.length,
          brokenIndex: i,
          entryId: String(entry._id),
          targetId: entry.targetId,
          message: `Chain verification failed at entry ${i} (${entry.targetId}): hashDigest mismatch.`,
        });
      }

      expectedPrevHash = entry.hashDigest;
    }

    return res.status(200).json({
      success: true,
      valid: true,
      count: logs.length,
      message: `Chain verified: ${logs.length} entries`,
    });
  } catch (err) {
    console.error("[AURA-BACKEND] [AUDIT-VERIFY] Verification error:", err.message);
    return res.status(500).json({
      success: false,
      valid: false,
      message: "Could not verify audit hash chain.",
    });
  }
};

// GET /api/audit-logs/export
export const exportAuditLogsCSV = async (req, res) => {
  console.log("[AURA-BACKEND] [AUDIT-EXPORT] Generating audit CSV...");

  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 });

    const headers = [
      "Timestamp",
      "Operator",
      "Role",
      "Action",
      "Target_ID",
      "Previous_Value",
      "New_Value",
      "Reason",
      "Previous_Hash",
      "Digest",
    ];

    const rows = logs.map((log) => [
      `"${new Date(log.timestamp).toISOString()}"`,
      `"${log.operator || "SYSTEM"}"`,
      `"${log.operatorRole || "N/A"}"`,
      `"${log.action}"`,
      `"${log.targetId}"`,
      `"${(log.previousValue || "").replace(/"/g, '""')}"`,
      `"${(log.newValue || "").replace(/"/g, '""')}"`,
      `"${(log.reason || "").replace(/"/g, '""')}"`,
      `"${log.prevHash || "GENESIS"}"`,
      `"${log.hashDigest}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const filename = `AURA_Audit_Trail_${Date.now()}.csv`;

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    console.log(`[AURA-BACKEND] [AUDIT-EXPORT] Sent ${logs.length} audit records.`);

    return res.status(200).send(csvContent);
  } catch (err) {
    console.error("[AURA-BACKEND] [AUDIT-EXPORT] Failed to generate CSV:", err.message);
    return res.status(500).json({ success: false, message: "Could not export audit records." });
  }
};