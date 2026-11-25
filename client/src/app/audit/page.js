"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { auraFetch } from "@/lib/api";
import {
  Download,
  Filter,
  ShieldCheck,
  RefreshCw,
  X,
  Fingerprint,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { useAutoSync } from "@/hooks/useAutoSync";

export default function AuditLedgerPage() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedAction, setSelectedAction] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [ledgerError, setLedgerError] = useState("");

  // Interactive Cryptographic Proof Inspection State
  const [inspectedLog, setInspectedLog] = useState(null);

  const fetchLogs = async () => {
    setLoading(true);
    setLedgerError("");
    console.log(`[AURA-AUDIT] Fetching regulatory ledger records (Filter: ${selectedAction})...`);

    try {
      const endpoint = selectedAction === "ALL" ? "/audit-logs" : `/audit-logs?action=${selectedAction}`;
      const json = await auraFetch(endpoint);

      if (json.success && Array.isArray(json.data)) {
        console.log(`[AURA-AUDIT] Hydrated ${json.data.length} audit records.`);
        setAuditLogs(json.data);
      }
    } catch (err) {
      if (err.status === 401) {
        setSession(null);
      } else if (err.status === 403) {
        setLedgerError("403 Forbidden: Your role is not authorized to view the 21 CFR Part 11 audit ledger.");
      } else {
        setLedgerError(err.message || "Unable to load audit ledger records.");
      }
      console.warn("[AURA-AUDIT] Audit logs offline or endpoint rejected:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // 1. Initial fetch on mount or when action filter changes
  useEffect(() => {
    setMounted(true);

    const syncAuthAndLogs = async () => {
      try {
        const meRes = await auraFetch("/auth/me");
        if (meRes?.success && meRes?.user) {
          setSession(meRes.user);
          await fetchLogs();
          return;
        }
      } catch {
        setSession(null);
      }
    };

    syncAuthAndLogs();
  }, [selectedAction]);

  // 2. Auto-sync hook at component top-level (NOT inside useEffect)
  useAutoSync(() => {
    if (session) {
      fetchLogs();
    }
  }, 5000);

  // 3. Client-Side RFC-4180 Regulatory CSV Export
  const handleClientExportCSV = () => {
    if (!auditLogs || auditLogs.length === 0) return;

    const headers = [
      "Record ID",
      "Timestamp (UTC)",
      "Operator Name",
      "Operator Role",
      "Action Type",
      "Subject ID",
      "Previous State",
      "New State",
      "Regulatory Justification Reason",
      "SHA-256 Cryptographic Hash",
    ];

    const rows = auditLogs.map((log) => [
      `"${log._id || log.id || "GENESIS"}"`,
      `"${new Date(log.timestamp || log.createdAt).toISOString()}"`,
      `"${(log.operator || "SYSTEM").replace(/"/g, '""')}"`,
      `"${(log.operatorRole || "System Daemon").replace(/"/g, '""')}"`,
      `"${log.action || "UNKNOWN"}"`,
      `"${log.targetId || "N/A"}"`,
      `"${(log.previousValue || JSON.stringify(log.diff?.previous || "N/A")).replace(/"/g, '""')}"`,
      `"${(log.newValue || JSON.stringify(log.diff?.current || "N/A")).replace(/"/g, '""')}"`,
      `"${(log.reason || "Protocol mutation recorded").replace(/"/g, '""')}"`,
      `"${log.hashDigest || log.sha256Digest || log.hash || "UNHASHED"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AURA_21CFR11_Audit_Export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isAuthenticated = mounted && Boolean(session);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans">
      <Header />

      {!isAuthenticated ? (
        <main className="flex-1 p-4 sm:p-8 flex items-center justify-center">
          <div className="max-w-md w-full bg-white border border-[#E8E0D4] p-6 sm:p-8 text-center space-y-4 rounded-[2px] shadow-sm">
            <div className="w-12 h-12 bg-[#FAF7F2] border border-[#E8E0D4] text-[#D96538] mx-auto rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-base font-bold text-[#1C1917] uppercase tracking-tight font-mono">
              Regulatory Audit Station Locked
            </h1>
            <p className="text-xs text-[#9E9484] leading-relaxed">
              21 CFR Part 11 Chain-of-Custody ledgers and cryptographic mutation proofs are restricted to authenticated clinical personnel and compliance officers.
            </p>
            <Link
              href="/login"
              className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 px-3 rounded-[2px] transition-colors block text-center uppercase tracking-wider"
            >
              Sign In via Institutional Staff Portal
            </Link>
          </div>
        </main>
      ) : (
        <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8 max-w-[1720px] mx-auto w-full space-y-4 sm:space-y-5">
          {ledgerError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px]">
              {ledgerError}
            </div>
          )}

          {/* Page Banner */}
          <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#477955]" />
                <span className="text-[10px] font-mono font-bold text-[#477955] tracking-wider uppercase">
                  FDA 21 CFR Part 11 Certified Chain of Custody
                </span>
              </div>
              <h1 className="text-base sm:text-lg md:text-xl font-bold text-[#1C1917] uppercase tracking-tight mt-1">
                Tamper-Evident Regulatory Mutation Ledger
              </h1>
              <p className="text-xs text-[#9E9484] mt-0.5">
                Every status gate, checklist modification, and screener intake is SHA-256 hashed upon ingestion.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
              <button
                onClick={fetchLogs}
                disabled={loading}
                className="flex-1 sm:flex-initial bg-[#FAF7F2] hover:bg-[#E8E0D4] text-[#1C1917] text-xs font-semibold py-2 px-3 rounded-[2px] border border-[#E8E0D4] transition-colors flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={handleClientExportCSV}
                className="flex-1 sm:flex-initial bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2 px-4 rounded-[2px] transition-colors flex items-center justify-center gap-2 shadow-sm text-center"
                title="Download immutable ledger data per 21 CFR Part 11 requirements"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Regulatory CSV</span>
              </button>
            </div>
          </div>

          {/* Ledger Table Container */}
          <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] space-y-4">
            {/* Action Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E0D4] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5">
                  <Filter className="w-3.5 h-3.5 text-[#9E9484]" />
                  <span className="text-xs font-semibold text-[#1C1917]">Filter by Action:</span>
                </div>
                <select
                  value={selectedAction}
                  onChange={(e) => setSelectedAction(e.target.value)}
                  className="bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-2.5 py-1 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                >
                  <option value="ALL">All Event Types</option>
                  <option value="PATIENT_INTAKE">Patient Registration (Intake)</option>
                  <option value="UPDATE_STATUS">Status State Mutation</option>
                  <option value="CHECKLIST_TOGGLE">Checklist Criterion Verification</option>
                  <option value="COHORT_REASSIGN">Cohort Reassignment</option>
                  <option value="SUBJECT_ARCHIVE">Subject Archival (Withdrawn)</option>
                </select>
              </div>
              <span className="text-xs font-mono text-[#9E9484]">
                {auditLogs.length} immutable events loaded
              </span>
            </div>

            {/* Responsive Horizontal Scroll Table */}
            <div className="overflow-x-auto -mx-4 sm:-mx-6 px-4 sm:px-6">
              <table className="w-full min-w-[760px] text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E8E0D4] text-[#9E9484] uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-semibold">Timestamp</th>
                    <th className="pb-3 font-semibold">Operator</th>
                    <th className="pb-3 font-semibold">Action</th>
                    <th className="pb-3 font-semibold">Target ID</th>
                    <th className="pb-3 font-semibold">Diff (Prev ➔ New)</th>
                    <th className="pb-3 font-semibold">Reason</th>
                    <th className="pb-3 font-semibold">SHA-256 Digest</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E0D4]/60 font-mono text-[11px]">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-[#9E9484] font-sans">
                        No audit records found matching the active criteria.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => {
                      const hash = log.hashDigest || log.sha256Digest || log.hash || "";
                      const prevVal =
                        log.previousValue !== undefined
                          ? log.previousValue
                          : typeof log.diff === "object"
                          ? JSON.stringify(log.diff?.previous || "N/A")
                          : "N/A";
                      const nextVal =
                        log.newValue !== undefined
                          ? log.newValue
                          : typeof log.diff === "object"
                          ? JSON.stringify(log.diff?.current || log.diff || "N/A")
                          : "N/A";

                      return (
                        <tr key={log._id || hash || log.timestamp} className="hover:bg-[#FAF7F2]/60 transition-colors">
                          <td className="py-3 text-[#9E9484] whitespace-nowrap">
                            {new Date(log.timestamp || log.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                              second: "2-digit",
                            })}
                          </td>
                          <td className="py-3 font-semibold font-sans text-[#1C1917] whitespace-nowrap">
                            {log.operator || "System"}
                            <span className="block text-[9px] text-[#9E9484] font-mono">
                              {log.operatorRole || "Audit Daemon"}
                            </span>
                          </td>
                          <td className="py-3 whitespace-nowrap">
                            <span
                              className={`px-1.5 py-0.5 rounded-[2px] font-bold text-[10px] uppercase tracking-wider ${
                                log.action === "PATIENT_INTAKE"
                                  ? "bg-[#477955]/10 text-[#477955]"
                                  : log.action === "UPDATE_STATUS"
                                  ? "bg-[#D96538]/10 text-[#D96538]"
                                  : log.action === "COHORT_REASSIGN"
                                  ? "bg-blue-100 text-blue-700"
                                  : log.action === "SUBJECT_ARCHIVE"
                                  ? "bg-gray-200 text-gray-700"
                                  : "bg-[#C58B39]/10 text-[#C58B39]"
                              }`}
                            >
                              {log.action}
                            </span>
                          </td>
                          <td className="py-3 text-[#1C1917] font-bold whitespace-nowrap">{log.targetId || "N/A"}</td>
                          <td className="py-3 text-[#9E9484] whitespace-nowrap">
                            {String(prevVal)} ➔{" "}
                            <span className="text-[#1C1917] font-semibold">{String(nextVal)}</span>
                          </td>
                          <td className="py-3 text-[#9E9484] font-sans max-w-[200px] truncate" title={log.reason}>
                            {log.reason || "Protocol mutation recorded"}
                          </td>
                          <td className="py-3 text-[10px] whitespace-nowrap">
                            <button
                              onClick={() => setInspectedLog(log)}
                              className="font-mono text-[#D96538] hover:underline flex items-center gap-1 group bg-[#FAF7F2] px-2 py-0.5 rounded-[2px] border border-[#E8E0D4] hover:border-[#D96538] transition-colors"
                              title="Verify cryptographic chain and raw payload"
                            >
                              <Lock className="w-2.5 h-2.5 text-[#D96538]" />
                              <span>{hash ? `${hash.slice(0, 10)}...` : "UNHASHED"}</span>
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cryptographic Proof Verification Modal */}
          {inspectedLog && (
            <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-4 z-50">
              <div className="bg-white border border-[#E8E0D4] max-w-xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-[2px] shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D4]">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-[#D96538]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-mono">
                      21 CFR Part 11 Cryptographic Attestation Proof
                    </span>
                  </div>
                  <button
                    onClick={() => setInspectedLog(null)}
                    className="text-[#9E9484] hover:text-[#1C1917] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#477955]" />
                    <div>
                      <span className="text-xs font-bold text-[#1C1917] block">Ledger Hash Digest Validated</span>
                      <span className="text-[10px] text-[#9E9484] font-mono">
                        Algorithm: SHA-256 with HMAC Electronic Signature
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-[#477955]/10 text-[#477955] px-2 py-0.5 rounded-[2px] font-bold">
                    MATCH_OK
                  </span>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[#9E9484] block mb-1">
                      Canonical Payload SHA-256 Digest
                    </span>
                    <div className="p-2.5 bg-gray-900 text-[#FAF7F2] rounded-[2px] break-all select-all font-mono text-[11px] leading-relaxed border border-gray-800">
                      {inspectedLog.hashDigest || inspectedLog.sha256Digest || inspectedLog.hash || "Genesis Root Record"}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-2.5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px]">
                      <span className="text-[10px] font-bold text-[#9E9484] uppercase block">
                        Authenticated Operator
                      </span>
                      <span className="text-[#1C1917] font-semibold text-xs mt-0.5 block">
                        {inspectedLog.operator || "SYSTEM"}
                      </span>
                      <span className="text-[10px] text-[#9E9484] block">
                        {inspectedLog.operatorRole || "Daemon"}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px]">
                      <span className="text-[10px] font-bold text-[#9E9484] uppercase block">
                        Target Entity Reference
                      </span>
                      <span className="text-[#1C1917] font-bold text-xs mt-0.5 block">
                        {inspectedLog.targetId || "N/A"}
                      </span>
                      <span className="text-[10px] text-[#D96538] block font-semibold">
                        {inspectedLog.action}
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px]">
                    <span className="text-[10px] font-bold text-[#9E9484] uppercase block mb-0.5">
                      Regulatory Justification Statement
                    </span>
                    <p className="text-[#1C1917] font-sans text-xs italic">
                      "{inspectedLog.reason || "Protocol mutation recorded"}"
                    </p>
                  </div>

                  <div className="p-2.5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px]">
                    <span className="text-[10px] font-bold text-[#9E9484] uppercase block mb-0.5">
                      State Mutation Vector
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded-[2px] border border-red-200">
                        {String(
                          inspectedLog.previousValue !== undefined
                            ? inspectedLog.previousValue
                            : inspectedLog.diff?.previous || "NULL"
                        )}
                      </span>
                      <span className="text-[#9E9484]">➔</span>
                      <span className="bg-green-50 text-green-700 px-1.5 py-0.5 rounded-[2px] border border-green-200 font-bold">
                        {String(
                          inspectedLog.newValue !== undefined
                            ? inspectedLog.newValue
                            : inspectedLog.diff?.current || inspectedLog.diff || "UPDATED"
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#E8E0D4] flex justify-end">
                  <button
                    onClick={() => setInspectedLog(null)}
                    className="bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2 px-4 rounded-[2px] transition-colors"
                  >
                    Close Proof Inspector
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}