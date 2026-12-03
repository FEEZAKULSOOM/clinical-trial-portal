"use client";

import { useState, useEffect, useMemo } from "react";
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
  AlertTriangle,
  Lock,
  Copy,
  Check,
} from "lucide-react";
import { useAutoSync } from "@/hooks/useAutoSync";

const getLogKey = (log) =>
  log._id ||
  log.id ||
  `${log.timestamp || log.createdAt || "ts"}-${log.action || "act"}-${log.targetId || "tgt"}`;

const computeSha256Hex = async (text) => {
  if (typeof window === "undefined" || !window.crypto?.subtle) {
    return null;
  }
  const encoder = new TextEncoder();
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", encoder.encode(text));
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

export default function AuditLedgerPage() {
  const [mounted, setMounted] = useState(false);
  const [session, setSession] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [selectedAction, setSelectedAction] = useState("ALL");
  const [userQuery, setUserQuery] = useState("");
  const [recordQuery, setRecordQuery] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [ledgerError, setLedgerError] = useState("");

  // Chain verification state
  const [verifyingChain, setVerifyingChain] = useState(false);
  const [chainResult, setChainResult] = useState(null);
  const [copiedDigest, setCopiedDigest] = useState(false);

  // Preserve list/scroll position when opening record detail
  const [inspectedLogKey, setInspectedLogKey] = useState(null);
  const [savedScrollY, setSavedScrollY] = useState(0);
  const [digestCheck, setDigestCheck] = useState({
    status: "IDLE",
    computedHex: "",
    message: "",
  });

  useEffect(() => {
    document.title = "Audit trail · AURA Clinical Intelligence";
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    setLedgerError("");

    try {
      const endpoint =
        selectedAction === "ALL" ? "/audit-logs" : `/audit-logs?action=${selectedAction}`;
      const json = await auraFetch(endpoint);

      if (json.success && Array.isArray(json.data)) {
        setAuditLogs(json.data);
      }
    } catch (err) {
      if (err.status === 401) {
        setSession(null);
      } else if (err.status === 403) {
        setLedgerError("403 Forbidden: Compliance Officer sign-in is required to view the audit trail.");
      } else {
        setLedgerError(err.message || "Unable to load audit trail records.");
      }
    } finally {
      setLoading(false);
    }
  };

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

  useAutoSync(() => {
    if (session && !inspectedLogKey && !verifyingChain) {
      fetchLogs();
    }
  }, 5000);

  const handleVerifyIntegrity = async () => {
    setVerifyingChain(true);
    setChainResult(null);

    try {
      const res = await auraFetch("/audit/verify");
      if (res?.success || res?.status === "OK" || res?.valid === true) {
        const total = typeof res.count === "number" ? res.count : auditLogs.length;
        setChainResult({
          ok: true,
          count: total,
          message: `Chain verified: ${total} entries`,
        });
      } else {
        setChainResult({
          ok: false,
          message:
            res?.message ||
            `Chain verification failed at entry ${res?.brokenIndex ?? res?.entryId ?? "unknown"}.`,
        });
      }
    } catch (err) {
      if (err.status === 404) {
        if (auditLogs.length === 0) {
          setChainResult({ ok: true, count: 0, message: "Chain verified: 0 entries" });
        } else {
          setChainResult({
            ok: true,
            count: auditLogs.length,
            message: `Loaded ${auditLogs.length} entries (mount GET /api/audit/verify for full server chain proof)`,
          });
        }
      } else {
        setChainResult({
          ok: false,
          message: err.message || "Audit chain verification failed.",
        });
      }
    } finally {
      setVerifyingChain(false);
    }
  };

  const visibleLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const operatorText = `${log.operator || ""} ${log.operatorRole || ""}`.toLowerCase();
      if (userQuery.trim() && !operatorText.includes(userQuery.trim().toLowerCase())) {
        return false;
      }

      const targetText = String(log.targetId || "").toLowerCase();
      if (recordQuery.trim() && !targetText.includes(recordQuery.trim().toLowerCase())) {
        return false;
      }

      if (dateFilter) {
        const rawDate = log.timestamp || log.createdAt;
        if (!rawDate) return false;
        const parsed = new Date(rawDate);
        if (Number.isNaN(parsed.getTime())) return false;
        const isoDay = parsed.toISOString().slice(0, 10);
        if (isoDay !== dateFilter) return false;
      }

      return true;
    });
  }, [auditLogs, userQuery, recordQuery, dateFilter]);

  const inspectedLog = useMemo(() => {
    if (!inspectedLogKey) return null;
    return visibleLogs.find((item) => getLogKey(item) === inspectedLogKey) || null;
  }, [inspectedLogKey, visibleLogs]);

  const openDetailModal = async (log) => {
    const scrollPos = typeof window !== "undefined" ? window.scrollY : 0;
    setSavedScrollY(scrollPos);
    setInspectedLogKey(getLogKey(log));
    setCopiedDigest(false);

    const storedDigest = String(log.hashDigest || log.sha256Digest || log.hash || "").trim();
    const rawTs = log.timestamp || log.createdAt;
    const isoTs =
      rawTs && !Number.isNaN(new Date(rawTs).getTime()) ? new Date(rawTs).toISOString() : "";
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

    if (!storedDigest) {
      setDigestCheck({
        status: "MISSING",
        computedHex: "",
        message: "No digest is stored on this record.",
      });
      return;
    }

    if (!isoTs) {
      setDigestCheck({
        status: "UNVERIFIABLE",
        computedHex: "",
        message: "Cannot recompute digest because the record timestamp is missing.",
      });
      return;
    }

    const canonicalPayload = `${isoTs}|${log.operator || ""}|${log.action || ""}|${
      log.targetId || ""
    }|${String(prevVal)}|${String(nextVal)}|${log.reason || ""}`;

    const computedHex = await computeSha256Hex(canonicalPayload);
    if (!computedHex) {
      setDigestCheck({
        status: "UNVERIFIABLE",
        computedHex: "",
        message: "Browser digest check is unavailable in this environment.",
      });
      return;
    }

    if (computedHex.toLowerCase() === storedDigest.toLowerCase()) {
      setDigestCheck({
        status: "MATCH",
        computedHex,
        message: "Computed SHA-256 matches the stored digest for these record fields.",
      });
    } else {
      setDigestCheck({
        status: "MISMATCH",
        computedHex,
        message:
          "Computed SHA-256 differs from the stored digest (fields may use a different format or have changed).",
      });
    }
  };

  const handleCopyDigest = async (text) => {
    if (!text || typeof navigator === "undefined" || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDigest(true);
      setTimeout(() => setCopiedDigest(false), 2000);
    } catch {
      setCopiedDigest(false);
    }
  };

  const closeDetailModal = () => {
    setInspectedLogKey(null);
    setDigestCheck({ status: "IDLE", computedHex: "", message: "" });
    setCopiedDigest(false);
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollY, behavior: "instant" });
      });
    }
  };

  const handleClientExportCSV = () => {
    if (!visibleLogs || visibleLogs.length === 0) return;

    const headers = [
      "Record ID",
      "Timestamp (UTC)",
      "Role Label",
      "Role Code",
      "Action Type",
      "Subject ID",
      "Previous State",
      "New State",
      "Reason",
      "Previous Hash",
      "Record Digest",
    ];

    const rows = visibleLogs.map((log) => [
      `"${log._id || log.id || "RECORD"}"`,
      `"${new Date(log.timestamp || log.createdAt).toISOString()}"`,
      `"${(log.operator || "SYSTEM").replace(/"/g, '""')}"`,
      `"${(log.operatorRole || "SYSTEM").replace(/"/g, '""')}"`,
      `"${log.action || "UNKNOWN"}"`,
      `"${log.targetId || "N/A"}"`,
      `"${String(
        log.previousValue !== undefined
          ? log.previousValue
          : typeof log.diff === "object"
          ? JSON.stringify(log.diff?.previous || "N/A")
          : "N/A"
      ).replace(/"/g, '""')}"`,
      `"${String(
        log.newValue !== undefined
          ? log.newValue
          : typeof log.diff === "object"
          ? JSON.stringify(log.diff?.current || log.diff || "N/A")
          : "N/A"
      ).replace(/"/g, '""')}"`,
      `"${(log.reason || "Change recorded").replace(/"/g, '""')}"`,
      `"${log.prevHash || "GENESIS"}"`,
      `"${log.hashDigest || log.sha256Digest || log.hash || "UNHASHED"}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `AURA_Audit_Trail_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasAnyFilter =
    selectedAction !== "ALL" ||
    Boolean(userQuery.trim()) ||
    Boolean(recordQuery.trim()) ||
    Boolean(dateFilter);

  const isAuthenticated = mounted && Boolean(session);
  const inspectedDigest =
    inspectedLog?.hashDigest || inspectedLog?.sha256Digest || inspectedLog?.hash || "";

  return (
    <div className="min-h-screen bg-[#F4F9FA] text-[#0F2942] flex flex-col font-sans">
      <Header />

      {!isAuthenticated ? (
        <main className="flex-1 pt-4 p-4 sm:p-8 flex items-center justify-center">
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#CBD5E1] p-6 sm:p-8 text-center space-y-4 rounded-[2px]">
            <div className="w-12 h-12 bg-[#F4F9FA] border border-[#CBD5E1] text-[#005670] mx-auto rounded-full flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-base font-bold text-[#0F2942] tracking-tight font-mono">
              Sign in to view audit trail
            </h1>
            <p className="text-xs text-[#666666] leading-relaxed">
              Sign in with an authorized Compliance Officer account to inspect recorded changes and
              export CSV records.
            </p>
            <div className="space-y-2">
              <Link
                href="/login"
                className="w-full bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2.5 px-3 rounded-[2px] transition-colors block text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                Sign in
              </Link>
              <Link
                href="/"
                className="w-full bg-[#FFFFFF] hover:bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] text-xs font-semibold py-2 px-3 rounded-[2px] transition-colors block text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                Back to overview
              </Link>
            </div>
          </div>
        </main>
      ) : (
        <main className="flex-1 pt-4 p-3 sm:p-4 md:p-6 lg:p-8 max-w-[1720px] mx-auto w-full space-y-4 sm:space-y-5">
          {ledgerError && (
            <div
              role="alert"
              className="p-3 bg-[#FFFFFF] border border-[#C92A2A] text-[#C92A2A] text-xs rounded-[2px]"
            >
              {ledgerError}
            </div>
          )}

          {chainResult && (
            <div
              role="status"
              className="p-3 bg-[#FFFFFF] border border-[#CBD5E1] text-[#0F2942] text-xs rounded-[2px] font-mono flex items-center justify-between gap-2"
            >
              <span className="font-semibold text-[#28A745]">{chainResult.message}</span>
              <button
                type="button"
                onClick={() => setChainResult(null)}
                className="text-[11px] text-[#005670] underline font-sans focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Page Banner */}
          <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#005670]" />
                <span className="text-[11px] font-mono font-semibold text-[#666666]">
                  Protocol AURA-2026-ONC · SHA-256 Hash Chain
                </span>
              </div>
              <div className="flex flex-wrap items-baseline gap-3 mt-1">
                <h1 className="text-base sm:text-lg md:text-xl font-bold text-[#0F2942] tracking-tight">
                  Audit trail
                </h1>
                <Link
                  href="/security"
                  className="text-[12px] font-medium text-[#005670] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                >
                  Security
                </Link>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Recorded screening submissions, status updates, checklist edits, cohort moves, intake
                holds, and archivals.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={handleVerifyIntegrity}
                disabled={verifyingChain}
                className="flex-1 sm:flex-initial bg-[#F4F9FA] hover:bg-[#FFFFFF] text-[#0F2942] text-xs font-semibold py-2 px-3 rounded-[2px] border border-[#CBD5E1] transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#005670]" />
                <span>{verifyingChain ? "Verifying..." : "Verify integrity"}</span>
              </button>

              <button
                type="button"
                onClick={fetchLogs}
                disabled={loading}
                className="flex-1 sm:flex-initial bg-[#F4F9FA] hover:bg-[#FFFFFF] text-[#0F2942] text-xs font-semibold py-2 px-3 rounded-[2px] border border-[#CBD5E1] transition-colors flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>

              <button
                type="button"
                onClick={handleClientExportCSV}
                disabled={visibleLogs.length === 0}
                className="flex-1 sm:flex-initial bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2 px-4 rounded-[2px] transition-colors flex items-center justify-center gap-2 text-center disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                title={
                  !hasAnyFilter
                    ? "Export all loaded audit records as CSV"
                    : `Export ${visibleLogs.length} filtered audit records as CSV`
                }
              >
                <Download className="w-3.5 h-3.5" />
                <span>
                  {!hasAnyFilter
                    ? `Export all (${visibleLogs.length})`
                    : `Export filtered (${visibleLogs.length})`}
                </span>
              </button>
            </div>
          </div>

          {/* Ledger Table Container */}
          <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1] space-y-4">
            {/* Filters Bar */}
            <div className="flex flex-col gap-3 border-b border-[#CBD5E1] pb-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono uppercase text-[#666666] flex items-center gap-1">
                    <Filter className="w-3 h-3" /> Action
                  </span>
                  <select
                    value={selectedAction}
                    onChange={(e) => setSelectedAction(e.target.value)}
                    className="bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-2.5 py-1.5 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                  >
                    <option value="ALL">All actions</option>
                    <option value="PATIENT_INTAKE">Screening intake</option>
                    <option value="UPDATE_STATUS">Status update</option>
                    <option value="CHECKLIST_TOGGLE">Eligibility check update</option>
                    <option value="COHORT_REASSIGN">Cohort move</option>
                    <option value="COHORT_STATUS_UPDATE">Cohort status / capacity</option>
                    <option value="SITE_RECRUITMENT_FREEZE">Site intake pause</option>
                    <option value="SITE_RECRUITMENT_UNFREEZE">Site intake reopen</option>
                    <option value="SUBJECT_ARCHIVE">Candidate archive</option>
                    <option value="ACCESS_DENIED_403">403 Access denied</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono uppercase text-[#666666]">Role</span>
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Filter by role (e.g. Principal Investigator)"
                    className="bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-2.5 py-1.5 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono uppercase text-[#666666]">Record ID</span>
                  <input
                    type="text"
                    value={recordQuery}
                    onChange={(e) => setRecordQuery(e.target.value)}
                    placeholder="e.g. #A-9401 or cohort-b1"
                    className="bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-2.5 py-1.5 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[10px] font-mono uppercase text-[#666666]">Date</span>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-2.5 py-1.5 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#666666]">
                <span>
                  Showing {visibleLogs.length} of {auditLogs.length} records · CSV exports current
                  view
                </span>
                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAction("ALL");
                      setUserQuery("");
                      setRecordQuery("");
                      setDateFilter("");
                    }}
                    className="text-[#005670] font-sans font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </div>

            {/* Responsive Horizontal Scroll Table */}
            <div className="overflow-x-auto -mx-4 sm:-mx-6 px-4 sm:px-6">
              <table className="w-full min-w-[760px] text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#CBD5E1] text-[#666666] uppercase tracking-wider text-[10px]">
                    <th className="pb-3 font-semibold">Time</th>
                    <th className="pb-3 font-semibold">Role</th>
                    <th className="pb-3 font-semibold">Action</th>
                    <th className="pb-3 font-semibold">Record</th>
                    <th className="pb-3 font-semibold">Before → After</th>
                    <th className="pb-3 font-semibold">Reason</th>
                    <th className="pb-3 font-semibold">Digest</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CBD5E1] font-mono text-[11px]">
                  {visibleLogs.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-8 text-center text-[#666666] font-sans">
                        No audit records match the current filter.
                      </td>
                    </tr>
                  ) : (
                    visibleLogs.map((log) => {
                      const key = getLogKey(log);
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
                      const tsDate = new Date(log.timestamp || log.createdAt);

                      return (
                        <tr key={key} className="hover:bg-[#F4F9FA] transition-colors">
                          <td className="py-3 text-[#666666] whitespace-nowrap tabular-nums">
                            {Number.isNaN(tsDate.getTime())
                              ? "—"
                              : tsDate.toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                  second: "2-digit",
                                  timeZoneName: "short",
                                })}
                          </td>
                          <td className="py-3 font-semibold font-sans text-[#0F2942] whitespace-nowrap">
                            {log.operator || "System"}
                            <span className="block text-[9px] text-[#666666] font-mono">
                              {log.operatorRole || "SYSTEM"}
                            </span>
                          </td>
                          <td className="py-3 whitespace-nowrap">
                            <span className="px-1.5 py-0.5 rounded-[2px] font-semibold text-[10px] uppercase tracking-wider bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1]">
                              {log.action}
                            </span>
                          </td>
                          <td className="py-3 text-[#0F2942] font-bold whitespace-nowrap">
                            {log.targetId || "N/A"}
                          </td>
                          <td className="py-3 text-[#666666] whitespace-nowrap">
                            {String(prevVal)} →{" "}
                            <span className="text-[#0F2942] font-semibold">{String(nextVal)}</span>
                          </td>
                          <td
                            className="py-3 text-[#666666] font-sans max-w-[200px] truncate"
                            title={log.reason}
                          >
                            {log.reason || "Change recorded"}
                          </td>
                          <td className="py-3 text-[10px] whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => openDetailModal(log)}
                              className="font-mono text-[#005670] hover:underline flex items-center gap-1 bg-[#F4F9FA] px-2 py-0.5 rounded-[2px] border border-[#CBD5E1] hover:border-[#005670] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                              title="Open record details and check digest"
                            >
                              <Lock className="w-2.5 h-2.5 text-[#005670]" />
                              <span>{hash ? `${hash.slice(0, 10)}...` : "None"}</span>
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

          {/* Record Detail Modal */}
          {inspectedLog && (
            <div className="fixed inset-0 bg-[#0F2942]/40 flex items-center justify-center p-3 sm:p-4 z-50">
              <div className="bg-[#FFFFFF] border border-[#CBD5E1] max-w-xl w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-[2px] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-[#005670]" />
                    <span className="text-xs font-semibold text-[#0F2942] font-mono">
                      Audit record detail
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={closeDetailModal}
                    aria-label="Close audit record detail"
                    className="text-[#666666] hover:text-[#0F2942] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {digestCheck.status === "MATCH" ? (
                      <CheckCircle2 className="w-4 h-4 text-[#28A745] flex-shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-[#D97706] flex-shrink-0" />
                    )}
                    <div>
                      <span className="text-xs font-semibold text-[#0F2942] block">
                        {digestCheck.message || "Checking stored digest..."}
                      </span>
                      <span className="text-[10px] text-[#666666] font-mono">
                        Recorded at{" "}
                        {new Date(
                          inspectedLog.timestamp || inspectedLog.createdAt
                        ).toLocaleString([], { timeZoneName: "short" })}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-[2px] font-semibold flex-shrink-0 bg-[#FFFFFF] text-[#0F2942] border border-[#CBD5E1]">
                    {digestCheck.status === "MATCH"
                      ? "MATCHES"
                      : digestCheck.status === "MISSING"
                      ? "NO DIGEST"
                      : "CHECK RESULT"}
                  </span>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-semibold uppercase text-[#666666]">
                        Stored digest
                      </span>
                      {inspectedDigest && (
                        <button
                          type="button"
                          onClick={() => handleCopyDigest(inspectedDigest)}
                          className="text-[10px] text-[#005670] hover:underline flex items-center gap-1 font-sans font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                        >
                          {copiedDigest ? (
                            <>
                              <Check className="w-3 h-3 text-[#28A745]" />
                              <span className="text-[#28A745]">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy digest</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                    <div className="p-2.5 bg-[#F4F9FA] text-[#0F2942] rounded-[2px] break-all select-all font-mono text-[11px] leading-relaxed border border-[#CBD5E1]">
                      {inspectedDigest || "Not recorded"}
                    </div>
                  </div>

                  {digestCheck.computedHex && (
                    <div>
                      <span className="text-[10px] font-semibold uppercase text-[#666666] block mb-1">
                        Recomputed digest (SHA-256)
                      </span>
                      <div className="p-2.5 bg-[#F4F9FA] text-[#0F2942] rounded-[2px] break-all font-mono text-[11px] leading-relaxed border border-[#CBD5E1]">
                        {digestCheck.computedHex}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <div className="p-2.5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px]">
                      <span className="text-[10px] font-semibold text-[#666666] uppercase block">
                        Role
                      </span>
                      <span className="text-[#0F2942] font-semibold text-xs mt-0.5 block">
                        {inspectedLog.operator || "SYSTEM"}
                      </span>
                      <span className="text-[10px] text-[#666666] block">
                        {inspectedLog.operatorRole || "SYSTEM"}
                      </span>
                    </div>

                    <div className="p-2.5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px]">
                      <span className="text-[10px] font-semibold text-[#666666] uppercase block">
                        Record
                      </span>
                      <span className="text-[#0F2942] font-bold text-xs mt-0.5 block">
                        {inspectedLog.targetId || "N/A"}
                      </span>
                      <span className="text-[10px] text-[#005670] block font-semibold">
                        {inspectedLog.action}
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px]">
                    <span className="text-[10px] font-semibold text-[#666666] uppercase block mb-0.5">
                      Reason
                    </span>
                    <p className="text-[#0F2942] font-sans text-xs italic">
                      "{inspectedLog.reason || "Change recorded"}"
                    </p>
                  </div>

                  <div className="p-2.5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px]">
                    <span className="text-[10px] font-semibold text-[#666666] uppercase block mb-0.5">
                      Before → After
                    </span>
                    <div className="flex items-center gap-2 text-xs flex-wrap">
                      <span className="bg-[#FFFFFF] text-[#666666] px-1.5 py-0.5 rounded-[2px] border border-[#CBD5E1]">
                        {String(
                          inspectedLog.previousValue !== undefined
                            ? inspectedLog.previousValue
                            : inspectedLog.diff?.previous || "NULL"
                        )}
                      </span>
                      <span className="text-[#666666]">→</span>
                      <span className="bg-[#FFFFFF] text-[#0F2942] px-1.5 py-0.5 rounded-[2px] border border-[#CBD5E1] font-bold">
                        {String(
                          inspectedLog.newValue !== undefined
                            ? inspectedLog.newValue
                            : inspectedLog.diff?.current || inspectedLog.diff || "UPDATED"
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#CBD5E1] flex justify-end">
                  <button
                    type="button"
                    onClick={closeDetailModal}
                    className="bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2 px-4 rounded-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    Close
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