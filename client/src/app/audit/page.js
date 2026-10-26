"use client";

import { useState, useEffect } from "react";
import Header from "@/components/Header";
import { auraFetch } from "@/lib/api";
import { Download, Filter, ShieldCheck, RefreshCw } from "lucide-react";
import { useAutoSync } from "@/hooks/useAutoSync";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export default function AuditLedgerPage() {
  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedAction, setSelectedAction] = useState("ALL");
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    console.log(`[AURA-AUDIT] Fetching regulatory ledger records (Filter: ${selectedAction})...`);

    try {
      const endpoint = selectedAction === "ALL" ? "/audit-logs" : `/audit-logs?action=${selectedAction}`;
      const json = await auraFetch(endpoint);

      if (json.success) {
        console.log(`[AURA-AUDIT] Hydrated ${json.data.length} audit records.`);
        setAuditLogs(json.data);
      }
    } catch (err) {
      console.warn("[AURA-AUDIT] Audit logs offline or endpoint rejected:", err.message);
    } finally {
      setLoading(false);
    }
  };

// 1. Initial fetch on mount or when action filter changes
  useEffect(() => {
    fetchLogs();
  }, [selectedAction]);

  // 2. Auto-sync hook at component top-level (NOT inside useEffect)
  useAutoSync(() => {
    fetchLogs();
  }, 5000);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans">
      <Header />

      <main className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8 max-w-[1720px] mx-auto w-full space-y-4 sm:space-y-5">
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
            <a
              href={`${API_BASE}/audit-logs/export`}
              download
              className="flex-1 sm:flex-initial bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2 px-4 rounded-[2px] transition-colors flex items-center justify-center gap-2 shadow-sm text-center"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Regulatory CSV</span>
            </a>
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
                  auditLogs.map((log) => (
                    <tr key={log._id || log.hashDigest} className="hover:bg-[#FAF7F2]/60 transition-colors">
                      <td className="py-3 text-[#9E9484] whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit",
                        })}
                      </td>
                      <td className="py-3 font-semibold font-sans text-[#1C1917] whitespace-nowrap">
                        {log.operator}
                        <span className="block text-[9px] text-[#9E9484] font-mono">{log.operatorRole}</span>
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
                      <td className="py-3 text-[#1C1917] font-bold whitespace-nowrap">{log.targetId}</td>
                      <td className="py-3 text-[#9E9484] whitespace-nowrap">
                        {log.previousValue} ➔ <span className="text-[#1C1917] font-semibold">{log.newValue}</span>
                      </td>
                      <td className="py-3 text-[#9E9484] font-sans max-w-[200px] truncate" title={log.reason}>
                        {log.reason}
                      </td>
                      <td className="py-3 text-[10px] text-[#9E9484] font-mono truncate max-w-[110px]" title={log.hashDigest}>
                        {log.hashDigest ? `${log.hashDigest.slice(0, 10)}...` : "UNHASHED"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}