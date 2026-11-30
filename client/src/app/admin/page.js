"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import { auraFetch } from "@/lib/api";
import {
  ShieldAlert,
  ShieldCheck,
  Server,
  Users,
  RefreshCw,
  Sliders,
  CheckCircle2,
  Lock,
  Unlock,
  AlertTriangle,
  UserCheck,
  FileSpreadsheet,
  Layers,
  ShieldBan,
  ArrowRightLeft,
  Archive,
  X,
  FileSignature,
} from "lucide-react";

export default function AdminPortalPage() {
  const [mounted, setMounted] = useState(false);
  const [sessionVerified, setSessionVerified] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [siteFrozen, setSiteFrozen] = useState(false);
  const [activeTab, setActiveTab] = useState("cohorts");
  const [bannerError, setBannerError] = useState("");
  const [bannerSuccess, setBannerSuccess] = useState("");

  // Pre-change Confirmation Modal State for Site Freeze & Capacity Changes
  const [pendingConfigChange, setPendingConfigChange] = useState(null);
  const [configReason, setConfigReason] = useState("");
  const [configError, setConfigError] = useState("");
  const [submittingConfig, setSubmittingConfig] = useState(false);

  // Candidate Mutation Modal States
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [modalMode, setModalMode] = useState(null); // 'reassign' | 'archive' | null
  const [targetCohort, setTargetCohort] = useState("Cohort B-1");
  const [auditReason, setAuditReason] = useState("");
  const [submittingAudit, setSubmittingAudit] = useState(false);
  const [actionError, setActionError] = useState("");

  const [activeRole, setActiveRole] = useState(null);

  const [cohorts, setCohorts] = useState([
    {
      id: "cohort-b1",
      name: "Cohort B-1: Low Dose (50mg)",
      indication: "Solid Tumors",
      quota: 40,
      status: "Recruiting",
    },
    {
      id: "cohort-b2",
      name: "Cohort B-2: Escalation (100mg)",
      indication: "Metastatic Melanoma",
      quota: 35,
      status: "Recruiting",
    },
    {
      id: "cohort-b3",
      name: "Cohort B-3: EGFR Targeted (200mg)",
      indication: "Non-Small Cell Lung Cancer",
      quota: 50,
      status: "Recruiting",
    },
  ]);

  const [teamMembers] = useState([
    {
      id: "USR-01",
      name: "Dr. Aditya Raj",
      role: "Principal Investigator",
      email: "investigator@aura.com",
      canApprove: true,
      canExportAudit: true,
      status: "Active",
    },
    {
      id: "USR-02",
      name: "Nilesh Sahu",
      role: "Site Administrator",
      email: "administrator@aura.com",
      canApprove: false,
      canExportAudit: true,
      status: "Active",
    },
    {
      id: "USR-03",
      name: "Gaurav",
      role: "Compliance Officer",
      email: "auditor@aura.com",
      canApprove: false,
      canExportAudit: true,
      status: "Read-Only",
    },
  ]);

  useEffect(() => {
    document.title = "Cohorts · AURA";
  }, []);

  const loadAdminTelemetry = async () => {
    setLoading(true);
    setBannerError("");
    try {
      const [candidatesRes, configRes] = await Promise.all([
        auraFetch("/candidates"),
        auraFetch("/config"),
      ]);

      if (candidatesRes?.data) {
        setCandidates(candidatesRes.data);
      }
      if (configRes?.data) {
        if (configRes.data.siteFrozen !== undefined) {
          setSiteFrozen(configRes.data.siteFrozen);
        }
        if (configRes.data.cohorts && configRes.data.cohorts.length > 0) {
          setCohorts(configRes.data.cohorts);
        }
      }
    } catch (err) {
      if (err.status === 401) {
        setActiveRole(null);
      } else if (err.status === 403) {
        setBannerError("Administrator access is required to view or change cohort settings.");
      } else {
        setBannerError(err.message || "Unable to load cohort data.");
      }
    } finally {
      setLoading(false);
    }
  };

  const openSiteFreezeConfirm = () => {
    const nextFrozen = !siteFrozen;
    setConfigError("");
    setConfigReason(
      nextFrozen
        ? "Pausing site screening intake for protocol review."
        : "Reopening site screening intake."
    );
    setPendingConfigChange({
      kind: "SITE_FREEZE",
      scope: "Site US-MA-001 (all cohorts)",
      beforeLabel: siteFrozen ? "Site intake: Paused" : "Site intake: Open",
      afterLabel: nextFrozen ? "Site intake: Paused" : "Site intake: Open",
      impact: nextFrozen
        ? "New screening entries will be blocked across all cohorts. Existing candidates remain in their current status."
        : "Screening submissions will resume for open cohorts.",
      nextFrozen,
    });
  };

  const openQuotaConfirm = (cohortId, delta) => {
    const currentCohort = cohorts.find((c) => c.id === cohortId);
    if (!currentCohort) return;
    const prevQuota = currentCohort.quota;
    const newQuota = Math.max(10, prevQuota + delta);
    if (newQuota === prevQuota) return;

    const cohortKey = currentCohort.name.split(":")[0].trim();
    const enrolled = candidates.filter(
      (c) => c.cohort === cohortKey && c.status !== "Archived"
    ).length;

    setConfigError("");
    setConfigReason(
      `Adjusting ${cohortKey} capacity from ${prevQuota} to ${newQuota}.`
    );
    setPendingConfigChange({
      kind: "QUOTA",
      scope: `${currentCohort.name} (${currentCohort.indication})`,
      beforeLabel: `Capacity: ${prevQuota}`,
      afterLabel: `Capacity: ${newQuota}`,
      impact: `${enrolled} active/non-archived candidates are currently in ${cohortKey}. ${
        newQuota - enrolled >= 0
          ? `${newQuota - enrolled} spots remaining after change.`
          : `${enrolled - newQuota} over the new capacity target.`
      }`,
      cohortId,
      newQuota,
    });
  };

  const openCohortLockConfirm = (cohortId) => {
    const currentCohort = cohorts.find((c) => c.id === cohortId);
    if (!currentCohort) return;
    const nextStatus =
      currentCohort.status === "Recruiting" ? "Locked (Capacity)" : "Recruiting";
    const cohortKey = currentCohort.name.split(":")[0].trim();
    const enrolled = candidates.filter(
      (c) => c.cohort === cohortKey && c.status !== "Archived"
    ).length;

    setConfigError("");
    setConfigReason(
      nextStatus === "Recruiting"
        ? `Reopening intake for ${cohortKey}.`
        : `Pausing intake for ${cohortKey}.`
    );
    setPendingConfigChange({
      kind: "COHORT_STATUS",
      scope: `${currentCohort.name} (${currentCohort.indication})`,
      beforeLabel: `Status: ${currentCohort.status}`,
      afterLabel: `Status: ${nextStatus}`,
      impact:
        nextStatus === "Recruiting"
          ? `New screening entries for ${cohortKey} will be accepted (${enrolled} currently in cohort).`
          : `New screening entries for ${cohortKey} will be paused (${enrolled} currently in cohort unaffected).`,
      cohortId,
      nextStatus,
    });
  };

  const handleConfirmConfigChange = async (e) => {
    e.preventDefault();
    if (!pendingConfigChange) return;
    if (!configReason.trim()) {
      setConfigError("Enter a reason before saving this change.");
      return;
    }

    setSubmittingConfig(true);
    setConfigError("");
    setBannerError("");
    setBannerSuccess("");

    try {
      if (pendingConfigChange.kind === "SITE_FREEZE") {
        await auraFetch("/config", {
          method: "PUT",
          body: JSON.stringify({
            siteFrozen: pendingConfigChange.nextFrozen,
            operator: activeRole?.name,
            operatorRole: activeRole?.role,
            reason: configReason.trim(),
          }),
        });
        setSiteFrozen(pendingConfigChange.nextFrozen);
        setBannerSuccess(
          pendingConfigChange.nextFrozen
            ? "Site intake paused and recorded in the audit trail."
            : "Site intake reopened and recorded in the audit trail."
        );
      } else if (pendingConfigChange.kind === "QUOTA") {
        const res = await auraFetch("/config/cohort-status", {
          method: "PATCH",
          body: JSON.stringify({
            cohortId: pendingConfigChange.cohortId,
            quota: pendingConfigChange.newQuota,
            operator: activeRole?.name,
            operatorRole: activeRole?.role,
            reason: configReason.trim(),
          }),
        });
        if (res?.data && Array.isArray(res.data)) {
          setCohorts(res.data);
        } else {
          setCohorts((prev) =>
            prev.map((c) =>
              c.id === pendingConfigChange.cohortId
                ? { ...c, quota: pendingConfigChange.newQuota }
                : c
            )
          );
        }
        setBannerSuccess("Cohort capacity updated and recorded in the audit trail.");
      } else if (pendingConfigChange.kind === "COHORT_STATUS") {
        const res = await auraFetch("/config/cohort-status", {
          method: "PATCH",
          body: JSON.stringify({
            cohortId: pendingConfigChange.cohortId,
            status: pendingConfigChange.nextStatus,
            operator: activeRole?.name,
            operatorRole: activeRole?.role,
            reason: configReason.trim(),
          }),
        });
        if (res?.data && Array.isArray(res.data)) {
          setCohorts(res.data);
        } else {
          setCohorts((prev) =>
            prev.map((c) =>
              c.id === pendingConfigChange.cohortId
                ? { ...c, status: pendingConfigChange.nextStatus }
                : c
            )
          );
        }
        setBannerSuccess("Cohort status updated and recorded in the audit trail.");
      }

      setPendingConfigChange(null);
      setConfigReason("");
    } catch (err) {
      if (err.status === 409) {
        setConfigError(
          "This setting was updated by another change. Refresh the list and review before saving."
        );
      } else if (err.status === 403) {
        setConfigError("Administrator access is required to save this change.");
      } else {
        setConfigError(err.message || "Could not save this change.");
      }
    } finally {
      setSubmittingConfig(false);
    }
  };

  useEffect(() => {
    setMounted(true);

    const verifySession = async () => {
      try {
        const meRes = await auraFetch("/auth/me");
        if (meRes?.success && meRes?.user) {
          const normalizedRole = String(meRes.user.role || "").toUpperCase();
          const verifiedSession = {
            id: meRes.user.id || meRes.user._id,
            name: meRes.user.name,
            email: meRes.user.email,
            role: meRes.user.role,
            title: meRes.user.title,
            badge:
              normalizedRole === "ADMIN"
                ? "Admin"
                : normalizedRole === "INVESTIGATOR"
                ? "Doctor"
                : "Auditor",
            isAdmin: normalizedRole === "ADMIN",
            siteId: meRes.user.siteId || "US-MA-001",
          };
          setActiveRole(verifiedSession);
          setSessionVerified(true);
          if (normalizedRole === "ADMIN") {
            await loadAdminTelemetry();
          }
          return;
        }
      } catch {
        setActiveRole(null);
      }
      setSessionVerified(true);
    };

    verifySession();
  }, []);

  const openReassignModal = (candidate) => {
    setSelectedCandidate(candidate);
    setTargetCohort(candidate.cohort === "Cohort B-1" ? "Cohort B-2" : "Cohort B-1");
    setAuditReason("Reassigned per protocol cohort review.");
    setActionError("");
    setModalMode("reassign");
  };

  const openArchiveModal = (candidate) => {
    setSelectedCandidate(candidate);
    setAuditReason("Candidate record archived per study update.");
    setActionError("");
    setModalMode("archive");
  };

  const handleExecuteRegulatoryAction = async (e) => {
    e.preventDefault();
    if (!auditReason.trim()) {
      setActionError("Enter a reason before saving this change.");
      return;
    }

    setSubmittingAudit(true);
    setActionError("");
    setBannerSuccess("");

    try {
      const encodedId = encodeURIComponent(selectedCandidate.patientId);
      if (modalMode === "reassign") {
        await auraFetch(`/candidates/${encodedId}/reassign-cohort`, {
          method: "PATCH",
          body: JSON.stringify({
            newCohort: targetCohort,
            operator: activeRole?.name,
            operatorRole: activeRole?.role,
            reason: auditReason.trim(),
          }),
        });
        setBannerSuccess(
          `Moved ${selectedCandidate.patientId} to ${targetCohort} and recorded in the audit trail.`
        );
      } else if (modalMode === "archive") {
        await auraFetch(`/candidates/${encodedId}/archive`, {
          method: "POST",
          body: JSON.stringify({
            operator: activeRole?.name,
            operatorRole: activeRole?.role,
            reason: auditReason.trim(),
          }),
        });
        setBannerSuccess(
          `Archived ${selectedCandidate.patientId} and recorded in the audit trail.`
        );
      }

      setModalMode(null);
      setSelectedCandidate(null);
      await loadAdminTelemetry();
    } catch (err) {
      if (err.status === 409) {
        setActionError(
          "This candidate record changed recently. Refresh the list and check current status before saving."
        );
      } else if (err.status === 403) {
        setActionError("Administrator access is required to save this change.");
      } else {
        setActionError(err.message || "Could not save this change.");
      }
    } finally {
      setSubmittingAudit(false);
    }
  };

  const roleStr = String(activeRole?.role || activeRole?.badge || "").toUpperCase();
  const isAdminAuthorized =
    mounted &&
    sessionVerified &&
    (Boolean(activeRole?.isAdmin) ||
      roleStr.includes("ADMIN") ||
      roleStr.includes("SITE ADMINISTRATOR"));

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans">
      <Header activeRole={activeRole} setActiveRole={setActiveRole} />

      {!isAdminAuthorized ? (
        <main className="flex-1 pt-4 p-4 sm:p-8 flex items-center justify-center">
          <div className="max-w-md w-full bg-white border border-[#E8E0D4] p-6 sm:p-8 text-center space-y-4 rounded-[2px] shadow-sm">
            <div className="w-12 h-12 bg-[#FAF7F2] border border-[#E8E0D4] text-[#D96538] mx-auto rounded-full flex items-center justify-center">
              <ShieldBan className="w-6 h-6" />
            </div>
            <h1 className="text-base font-bold text-[#1C1917] uppercase tracking-tight font-mono">
              Sign in as an administrator to manage cohorts
            </h1>
            <p className="text-xs text-[#786E5E] leading-relaxed">
              {activeRole?.name
                ? `Signed in as ${activeRole.name} (${activeRole.role || "Staff"}). This workspace requires the Admin role.`
                : "Sign in with an administrator account to adjust cohort capacity, pause intake, or update candidate cohort assignments."}
            </p>
            <div className="space-y-2">
              <Link
                href="/login"
                className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 px-3 rounded-[2px] transition-colors block text-center uppercase tracking-wider"
              >
                Sign in
              </Link>
              <Link
                href="/"
                className="w-full bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] text-xs font-semibold py-2 px-3 rounded-[2px] transition-colors block text-center"
              >
                Back to overview
              </Link>
            </div>
          </div>
        </main>
      ) : (
        <main className="flex-1 pt-4 pb-4 sm:pb-6 lg:pb-8 px-3 sm:px-4 md:px-6 lg:px-8 max-w-[1720px] mx-auto w-full space-y-4 sm:space-y-6">
          {bannerError && (
            <div
              role="alert"
              className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px]"
            >
              {bannerError}
            </div>
          )}
          {bannerSuccess && (
            <div
              role="status"
              className="p-3 bg-[#477955]/10 border border-[#477955]/30 text-[#477955] text-xs rounded-[2px] flex items-center justify-between gap-2"
            >
              <span>{bannerSuccess}</span>
              <button
                type="button"
                onClick={() => setBannerSuccess("")}
                className="text-[11px] underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Top Banner */}
          <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono font-bold text-[#D96538] uppercase tracking-wider bg-[#D96538]/10 px-2 py-0.5 rounded-[2px]">
                  Study AURA-2026-ONC
                </span>
                <span className="text-[10px] text-[#9E9484] font-mono">Site: US-MA-001</span>
              </div>
              <h1 className="text-base sm:text-lg md:text-xl font-bold uppercase tracking-tight text-[#1C1917] mt-1.5">
                Cohorts
              </h1>
              <p className="text-xs text-[#786E5E] mt-0.5">
                Manage cohort capacity, pause or reopen site intake, and record reasons for
                candidate moves.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
              <Link
                href="/audit"
                className="flex-1 sm:flex-initial bg-white hover:bg-[#FAF7F2] text-[#1C1917] text-xs font-semibold py-2 px-3.5 rounded-[2px] border border-[#E8E0D4] transition-colors flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#477955]" />
                <span>Audit trail</span>
              </Link>

              <button
                type="button"
                onClick={openSiteFreezeConfirm}
                className={`flex-1 sm:flex-initial text-xs font-semibold py-2 px-3.5 rounded-[2px] border transition-colors flex items-center justify-center gap-2 ${
                  siteFrozen
                    ? "bg-red-600 text-white border-red-700"
                    : "bg-white text-[#1C1917] border-[#E8E0D4] hover:bg-[#FAF7F2]"
                }`}
              >
                {siteFrozen ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Unlock className="w-3.5 h-3.5" />
                )}
                <span>{siteFrozen ? "Resume site intake" : "Pause site intake"}</span>
              </button>

              <button
                type="button"
                onClick={loadAdminTelemetry}
                disabled={loading}
                className="flex-1 sm:flex-initial bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2 px-4 rounded-[2px] transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh list</span>
              </button>
            </div>
          </div>

          {/* Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-4 sm:p-5 rounded-[2px] border border-[#E8E0D4]">
              <div className="flex items-center justify-between text-[#9E9484] text-[11px] font-semibold uppercase tracking-wider">
                <span>Site Intake</span>
                <Server className="w-4 h-4 text-[#D96538]" />
              </div>
              <div className="text-base sm:text-lg font-bold text-[#1C1917] mt-2">
                {siteFrozen ? (
                  <span className="text-red-600 flex items-center gap-1.5 font-mono">
                    <AlertTriangle className="w-4 h-4" /> Paused
                  </span>
                ) : (
                  <span className="text-[#477955] flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-4 h-4" /> Open
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#9E9484] block mt-1 font-mono">
                Protocol AURA-2026-ONC
              </span>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-[2px] border border-[#E8E0D4]">
              <div className="flex items-center justify-between text-[#9E9484] text-[11px] font-semibold uppercase tracking-wider">
                <span>Active</span>
                <Users className="w-4 h-4 text-[#477955]" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#477955] mt-2 tabular-nums">
                {candidates.filter((c) => c.status === "Active").length}
              </div>
              <span className="text-[11px] text-[#9E9484] block mt-1">Active candidates</span>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-[2px] border border-[#E8E0D4]">
              <div className="flex items-center justify-between text-[#9E9484] text-[11px] font-semibold uppercase tracking-wider">
                <span>Screening</span>
                <Sliders className="w-4 h-4 text-[#D96538]" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#D96538] mt-2 tabular-nums">
                {candidates.filter((c) => c.status === "Screening").length}
              </div>
              <span className="text-[11px] text-[#9E9484] block mt-1">Awaiting review</span>
            </div>

            <div className="bg-white p-4 sm:p-5 rounded-[2px] border border-[#E8E0D4]">
              <div className="flex items-center justify-between text-[#9E9484] text-[11px] font-semibold uppercase tracking-wider">
                <span>Pending / Archived</span>
                <ShieldAlert className="w-4 h-4 text-[#C58B39]" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#C58B39] mt-2 tabular-nums">
                {
                  candidates.filter((c) => c.status === "Pending" || c.status === "Archived")
                    .length
                }
              </div>
              <span className="text-[11px] text-[#786E5E] block mt-1">On hold or archived</span>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="border-b border-[#E8E0D4] flex items-center gap-4 sm:gap-6 text-xs font-semibold overflow-x-auto no-scrollbar whitespace-nowrap">
            <button
              type="button"
              onClick={() => setActiveTab("cohorts")}
              className={`pb-2.5 transition-colors flex items-center gap-2 flex-shrink-0 ${
                activeTab === "cohorts"
                  ? "border-b-2 border-[#D96538] text-[#1C1917]"
                  : "text-[#9E9484] hover:text-[#1C1917]"
              }`}
            >
              <Layers className="w-4 h-4" />
              Cohorts ({cohorts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("team")}
              className={`pb-2.5 transition-colors flex items-center gap-2 flex-shrink-0 ${
                activeTab === "team"
                  ? "border-b-2 border-[#D96538] text-[#1C1917]"
                  : "text-[#9E9484] hover:text-[#1C1917]"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Staff access ({teamMembers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("candidates")}
              className={`pb-2.5 transition-colors flex items-center gap-2 flex-shrink-0 ${
                activeTab === "candidates"
                  ? "border-b-2 border-[#D96538] text-[#1C1917]"
                  : "text-[#9E9484] hover:text-[#1C1917]"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Candidates ({candidates.length})
            </button>
          </div>

          {/* Tab 1: Cohorts View */}
          {activeTab === "cohorts" && (
            <div className="bg-white p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {cohorts.map((cohort) => {
                  const cohortKey = cohort.name.split(":")[0].trim();
                  const enrolled = candidates.filter(
                    (c) => c.cohort === cohortKey && c.status !== "Archived"
                  ).length;
                  const remaining = Math.max(0, cohort.quota - enrolled);
                  const percentage = Math.min(100, Math.round((enrolled / cohort.quota) * 100));

                  return (
                    <div
                      key={cohort.id}
                      className="p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-xs font-bold text-[#1C1917]">{cohort.name}</span>
                          <span
                            className={`text-[9px] font-bold uppercase font-mono px-1.5 py-0.5 rounded-[2px] flex-shrink-0 ${
                              cohort.status === "Recruiting"
                                ? "bg-[#477955]/10 text-[#477955] border border-[#477955]/30"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {cohort.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#9E9484] block mt-0.5">
                          {cohort.indication}
                        </span>

                        <div className="mt-4">
                          <div className="flex justify-between text-[11px] font-mono text-[#9E9484] mb-1.5 tabular-nums">
                            <span>Enrolled / Capacity</span>
                            <span>
                              {enrolled} / {cohort.quota} ({remaining} left)
                            </span>
                          </div>
                          <div className="w-full bg-[#E8E0D4] h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-500 ${
                                percentage > 85 ? "bg-[#D96538]" : "bg-[#477955]"
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#E8E0D4] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 font-mono tabular-nums">
                          <span className="text-[10px] text-[#9E9484]">Capacity:</span>
                          <button
                            type="button"
                            onClick={() => openQuotaConfirm(cohort.id, -5)}
                            className="w-6 h-6 bg-white border border-[#E8E0D4] rounded-[2px] flex items-center justify-center hover:bg-gray-100 font-bold"
                          >
                            -
                          </button>
                          <span className="px-1 font-bold text-[#1C1917]">{cohort.quota}</span>
                          <button
                            type="button"
                            onClick={() => openQuotaConfirm(cohort.id, 5)}
                            className="w-6 h-6 bg-white border border-[#E8E0D4] rounded-[2px] flex items-center justify-center hover:bg-gray-100 font-bold"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => openCohortLockConfirm(cohort.id)}
                          className="text-[11px] font-semibold text-[#D96538] hover:underline"
                        >
                          {cohort.status === "Recruiting" ? "Pause intake" : "Reopen intake"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Tab 2: Staff Access View */}
          {activeTab === "team" && (
            <div className="bg-white p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] space-y-4">
              <div className="w-full overflow-x-auto rounded-[2px] border border-[#E8E0D4]">
                <table className="w-full min-w-[700px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E0D4] bg-[#FAF7F2] text-[#9E9484] uppercase tracking-wider font-mono text-[10px]">
                      <th className="py-2.5 px-3 font-semibold">ID</th>
                      <th className="py-2.5 px-3 font-semibold">Name &amp; Role</th>
                      <th className="py-2.5 px-3 font-semibold">Email</th>
                      <th className="py-2.5 px-3 font-semibold">Status Updates</th>
                      <th className="py-2.5 px-3 font-semibold">Audit Export</th>
                      <th className="py-2.5 px-3 font-semibold">Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E0D4]/60 font-mono text-[11px] bg-white">
                    {teamMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-[#FAF7F2]/60">
                        <td className="py-3 px-3 text-[#9E9484]">{member.id}</td>
                        <td className="py-3 px-3 font-semibold font-sans text-[#1C1917]">
                          {member.name}
                        </td>
                        <td className="py-3 px-3 text-[#9E9484]">{member.email}</td>
                        <td className="py-3 px-3 font-sans">
                          {member.canApprove ? (
                            <span className="text-[#477955] flex items-center gap-1 font-semibold text-[11px]">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Investigator
                            </span>
                          ) : (
                            <span className="text-[#9E9484] text-[11px]">Not assigned</span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-sans">
                          {member.canExportAudit ? "Allowed" : "Not allowed"}
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <span className="bg-[#477955]/10 text-[#477955] border border-[#477955]/30 px-2 py-0.5 rounded-[2px] font-bold text-[10px] font-mono">
                            {member.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Candidates Ledger */}
          {activeTab === "candidates" && (
            <div className="bg-white p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] space-y-4">
              <div className="w-full overflow-x-auto rounded-[2px] border border-[#E8E0D4]">
                <table className="w-full min-w-[780px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E0D4] bg-[#FAF7F2] text-[#9E9484] uppercase tracking-wider font-mono text-[10px]">
                      <th className="py-2.5 px-3 font-semibold">Subject ID</th>
                      <th className="py-2.5 px-3 font-semibold">Candidate</th>
                      <th className="py-2.5 px-3 font-semibold">Cohort</th>
                      <th className="py-2.5 px-3 font-semibold">Biomarkers</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E0D4]/60 font-mono text-[11px] bg-white">
                    {candidates.map((c) => (
                      <tr key={c.patientId} className="hover:bg-[#FAF7F2]/60">
                        <td className="py-3 px-3 font-bold text-[#1C1917]">{c.patientId}</td>
                        <td className="py-3 px-3 font-semibold font-sans text-[#1C1917]">
                          {c.name}
                          <span className="block text-[10px] text-[#9E9484] font-mono">
                            {c.age} y/o · {c.gender}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-sans text-[#9E9484]">
                          {c.cohort || "Cohort B-1"}
                        </td>
                        <td className="py-3 px-3 text-[#1C1917] tabular-nums">
                          {c.biomarkers?.hba1c}% · {c.biomarkers?.egfr}
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <span
                            className={`px-2 py-0.5 rounded-[2px] text-[10px] font-bold uppercase tracking-wider font-mono ${
                              c.status === "Active"
                                ? "bg-[#477955]/10 text-[#477955] border border-[#477955]/30"
                                : c.status === "Archived"
                                ? "bg-gray-100 text-gray-700 border border-gray-200"
                                : "bg-[#D96538]/10 text-[#D96538] border border-[#D96538]/30"
                            }`}
                          >
                            {c.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right font-sans">
                          {c.status !== "Archived" ? (
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openReassignModal(c)}
                                className="text-[11px] font-semibold text-[#1C1917] hover:text-[#D96538] border border-[#E8E0D4] px-2 py-1 rounded-[2px] hover:bg-white flex items-center gap-1 transition-colors"
                                title="Move candidate to another cohort"
                              >
                                <ArrowRightLeft className="w-3 h-3" />
                                Move cohort
                              </button>
                              <button
                                type="button"
                                onClick={() => openArchiveModal(c)}
                                className="text-[11px] font-semibold text-red-600 hover:text-red-800 border border-red-200 px-2 py-1 rounded-[2px] hover:bg-red-50 flex items-center gap-1 transition-colors"
                                title="Archive candidate record"
                              >
                                <Archive className="w-3 h-3" />
                                Archive
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#9E9484] italic font-mono">
                              Archived
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Pre-Change Confirmation Modal for Site Freeze, Cohort Status & Capacity */}
          {pendingConfigChange && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-3 sm:p-4 z-50">
              <div className="bg-white border border-[#E8E0D4] max-w-lg w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-[2px] shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D4]">
                  <div className="flex items-center gap-2">
                    <FileSignature className="w-4 h-4 text-[#D96538]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-mono">
                      Review change before saving
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingConfigChange(null)}
                    className="text-[#9E9484] hover:text-[#1C1917]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] text-xs space-y-1.5 font-mono">
                  <div>
                    Scope: <strong className="text-[#1C1917]">{pendingConfigChange.scope}</strong>
                  </div>
                  <div>
                    Before → After:{" "}
                    <span className="text-[#1C1917]">{pendingConfigChange.beforeLabel}</span> →{" "}
                    <span className="text-[#D96538] font-bold">
                      {pendingConfigChange.afterLabel}
                    </span>
                  </div>
                  <div className="font-sans text-[#786E5E] pt-1">
                    <strong>Effect:</strong> {pendingConfigChange.impact}
                  </div>
                  <div className="pt-1 border-t border-[#E8E0D4]/70 text-[11px]">
                    Signer: <strong className="text-[#1C1917]">{activeRole?.name}</strong> (
                    {activeRole?.role}) · Meaning: Governance setting change · Time:{" "}
                    {new Date().toLocaleString()}
                  </div>
                </div>

                <form onSubmit={handleConfirmConfigChange} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1 font-mono">
                      Reason for change (required)
                    </label>
                    <textarea
                      rows={3}
                      value={configReason}
                      onChange={(e) => setConfigReason(e.target.value)}
                      placeholder="Enter the reason for this change..."
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2.5 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                      required
                    />
                  </div>

                  {configError && (
                    <div
                      role="alert"
                      className="p-2.5 bg-red-50 border border-red-200 text-red-600 text-xs rounded-[2px]"
                    >
                      {configError}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E0D4]">
                    <button
                      type="button"
                      onClick={() => setPendingConfigChange(null)}
                      className="px-3 py-2 text-xs text-[#9E9484] hover:text-[#1C1917]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingConfig}
                      className="bg-[#1C1917] hover:bg-[#D96538] text-white px-4 py-2 rounded-[2px] text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {submittingConfig ? "Saving..." : "Save change"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Modal for Candidate Cohort Move or Archive */}
          {modalMode && selectedCandidate && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-3 sm:p-4 z-50">
              <div className="bg-white border border-[#E8E0D4] max-w-lg w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-[2px] shadow-2xl space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D4]">
                  <div className="flex items-center gap-2">
                    <FileSignature className="w-4 h-4 text-[#D96538]" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-mono">
                      {modalMode === "reassign"
                        ? "Move candidate cohort"
                        : "Archive candidate"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalMode(null)}
                    className="text-[#9E9484] hover:text-[#1C1917]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] text-xs space-y-1 font-mono">
                  <div>
                    Subject ID: <strong className="text-[#1C1917]">{selectedCandidate.patientId}</strong>{" "}
                    ({selectedCandidate.name})
                  </div>
                  <div>
                    Before → After:{" "}
                    <span className="text-[#D96538] font-bold">
                      {modalMode === "reassign"
                        ? `${selectedCandidate.cohort} → ${targetCohort}`
                        : `${selectedCandidate.status} → Archived`}
                    </span>
                  </div>
                  <div>
                    Signer: <span className="text-[#1C1917]">{activeRole?.name}</span> (
                    {activeRole?.role}) · Meaning:{" "}
                    {modalMode === "reassign" ? "Cohort assignment update" : "Candidate archival"} ·
                    Time: {new Date().toLocaleString()}
                  </div>
                </div>

                <form onSubmit={handleExecuteRegulatoryAction} className="space-y-4 text-xs">
                  {modalMode === "reassign" && (
                    <div>
                      <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1 font-mono">
                        Destination cohort
                      </label>
                      <select
                        value={targetCohort}
                        onChange={(e) => setTargetCohort(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                      >
                        <option value="Cohort B-1">Cohort B-1: Low Dose 50mg (Solid Tumors)</option>
                        <option value="Cohort B-2">
                          Cohort B-2: Escalation 100mg (Metastatic Melanoma)
                        </option>
                        <option value="Cohort B-3">
                          Cohort B-3: EGFR Targeted 200mg (NSCLC)
                        </option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1 font-mono">
                      Reason for change (required)
                    </label>
                    <textarea
                      rows={3}
                      value={auditReason}
                      onChange={(e) => setAuditReason(e.target.value)}
                      placeholder="Enter the reason for this change..."
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2.5 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                      required
                    />
                    <span className="text-[10px] text-[#9E9484] block mt-1 font-mono">
                      Recorded with your name, role, timestamp, and reason in the audit trail.
                    </span>
                  </div>

                  {actionError && (
                    <div
                      role="alert"
                      className="p-2.5 bg-red-50 border border-red-200 text-red-600 text-xs rounded-[2px]"
                    >
                      {actionError}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E0D4]">
                    <button
                      type="button"
                      onClick={() => setModalMode(null)}
                      className="px-3 py-2 text-xs text-[#9E9484] hover:text-[#1C1917]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingAudit}
                      className="bg-[#1C1917] hover:bg-[#D96538] text-white px-4 py-2 rounded-[2px] text-xs font-semibold transition-colors disabled:opacity-50"
                    >
                      {submittingAudit ? "Saving..." : "Save change"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}

