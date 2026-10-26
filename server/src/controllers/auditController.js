import AuditLog from "../models/AuditLog.js";

// GET /api/audit-logs/export
export const exportAuditLogsCSV = async (req, res) => {
  console.log("[AURA-BACKEND] [AUDIT-EXPORT] Generating 21 CFR Part 11 CSV stream...");

  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 });

    // Define CSV Headers
    const headers = [
      "Timestamp",
      "Operator",
      "Role",
      "Action",
      "Target_ID",
      "Previous_Value",
      "New_Value",
      "Reason",
      "SHA256_Digest",
    ];

    // Build CSV Content rows
    const rows = logs.map((log) => [
      `"${new Date(log.timestamp).toISOString()}"`,
      `"${log.operator || "SYSTEM"}"`,
      `"${log.operatorRole || "N/A"}"`,
      `"${log.action}"`,
      `"${log.targetId}"`,
      `"${(log.previousValue || "").replace(/"/g, '""')}"`,
      `"${(log.newValue || "").replace(/"/g, '""')}"`,
      `"${(log.reason || "").replace(/"/g, '""')}"`,
      `"${log.hashDigest}"`,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const filename = `AURA_21CFR11_Audit_${Date.now()}.csv`;

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    console.log(`[AURA-BACKEND] [AUDIT-EXPORT] Dispatched ${logs.length} audit records.`);
    
    return res.status(200).send(csvContent);
  } catch (err) {
    console.error("[AURA-BACKEND] [AUDIT-EXPORT] Failed to generate CSV:", err.message);
    return res.status(500).json({ success: false, message: "Failed to export audit ledger." });
  }
};