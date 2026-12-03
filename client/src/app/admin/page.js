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

  const [pendingConfigChange, setPendingConfigChange] = useState(null);
  const [configReason, setConfigReason] = useState("");
  const [configError, setConfigError] = useState("");
  const [submittingConfig, setSubmittingConfig] = useState(false);

  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [targetCohort, setTargetCohort] = useState("Cohort B-1: Solid Tumors (50mg)");
  const [auditReason, setAuditReason] = useState("");
  const [submittingAudit, setSubmittingAudit] = useState(false);
  const [actionError, setActionError] = useState("");

  const [activeRole, setActiveRole] = useState(null);

  const [cohorts, setCohorts] = useState([
    {
      id: "cohort-b1",
      name: "Cohort B-1: Solid Tumors (50mg)",
      indication: "Solid Tumors",
      quota: 40,
      status: "Recruiting",
    },
    {
      id: "cohort-b2",
      name: "Cohort B-2: Metastatic Melanoma (100mg)",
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
      name: "Principal Investigator",
      role: "Principal Investigator",
      email: "investigator@aura.com",
      canApprove: true,
      canExportAudit: false,
      status: "Active",
    },
    {
      id: "USR-02",
      name: "Site Administrator",
      role: "Site Administrator",
      email: "administrator@aura.com",
      canApprove: false,
      canExportAudit: false,
      status: "Active",
    },
    {
      id: "USR-03",
      name: "Compliance Officer",
      role: "Compliance Officer",
      email: "auditor@aura.com",
      canApprove: false,
      canExportAudit: true,
      status: "Read-Only",
    },
  ]);

  useEffect(() => {
    document.title = "Cohorts · AURA Clinical Intelligence";
  }, []);

  const matchesCohort = (candidateCohort, cohortObj) => {
    if (!candidateCohort) return false;
    const prefix = cohortObj.name.split(":")[0].trim().toLowerCase();
    const c = candidateCohort.trim().toLowerCase();
    return c === cohortObj.name.toLowerCase() || c === prefix || c.startsWith(`${prefix}:`);
  };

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
        setBannerError("Site Administrator access is required to view or change cohort settings.");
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

    const enrolled = candidates.filter(
      (c) => matchesCohort(c.cohort, currentCohort) && c.status === "Active"
    ).length;

    setConfigError("");
    setConfigReason(
      `Adjusting ${currentCohort.name} capacity from ${prevQuota} to ${newQuota}.`
    );
    setPendingConfigChange({
      kind: "QUOTA",
      scope: `${currentCohort.name} (${currentCohort.indication})`,
      beforeLabel: `Capacity: ${prevQuota}`,
      afterLabel: `Capacity: ${newQuota}`,
      impact: `${enrolled} active candidates are currently enrolled in this cohort. ${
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
    const enrolled = candidates.filter(
      (c) => matchesCohort(c.cohort, currentCohort) && c.status === "Active"
    ).length;

    setConfigError("");
    setConfigReason(
      nextStatus === "Recruiting"
        ? `Reopening intake for ${currentCohort.name}.`
        : `Pausing intake for ${currentCohort.name}.`
    );
    setPendingConfigChange({
      kind: "COHORT_STATUS",
      scope: `${currentCohort.name} (${currentCohort.indication})`,
      beforeLabel: `Status: ${currentCohort.status}`,
      afterLabel: `Status: ${nextStatus}`,
      impact:
        nextStatus === "Recruiting"
          ? `New screening entries for ${currentCohort.name} will be accepted (${enrolled} active).`
          : `New screening entries for ${currentCohort.name} will be paused (${enrolled} active unaffected).`,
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
            operator: "Site Administrator",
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
            operator: "Site Administrator",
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
            operator: "Site Administrator",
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
        setConfigError("Site Administrator access is required to save this change.");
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
          const roleLabel =
            normalizedRole === "ADMIN"
              ? "Site Administrator"
              : normalizedRole === "INVESTIGATOR"
              ? "Principal Investigator"
              : "Compliance Officer";
          const verifiedSession = {
            id: meRes.user.id || meRes.user._id,
            name: roleLabel,
            email: meRes.user.email,
            role: meRes.user.role,
            title: roleLabel,
            badge:
              normalizedRole === "ADMIN"
                ? "Admin"
                : normalizedRole === "INVESTIGATOR"
                ? "Investigator"
                : "Compliance Officer",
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
    setTargetCohort("Cohort B-1: Solid Tumors (50mg)");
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
            operator: "Site Administrator",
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
            operator: "Site Administrator",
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
      } else if (err.status === 403 || err.status === 400) {
        setActionError(err.message || "Unable to complete cohort assignment.");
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

  const her2PositiveCount = candidates.filter(
    (c) => c.biomarkers?.her2Status === "Positive"
  ).length;
  const egfrMutatedCount = candidates.filter(
    (c) => c.biomarkers?.egfrMutation === "Yes"
  ).length;

  return (
    <div className="min-h-screen bg-[#F4F9FA] text-[#0F2942] flex flex-col font-sans">
      <Header activeRole={activeRole} setActiveRole={setActiveRole} />

      {!isAdminAuthorized ? (
        <main className="flex-1 pt-4 p-4 sm:p-8 flex items-center justify-center">
          <div className="max-w-md w-full bg-[#FFFFFF] border border-[#CBD5E1] p-6 sm:p-8 text-center space-y-4 rounded-[2px]">
            <div className="w-12 h-12 bg-[#F4F9FA] border border-[#CBD5E1] text-[#005670] mx-auto rounded-full flex items-center justify-center">
              <ShieldBan className="w-6 h-6" />
            </div>
            <h1 className="text-base font-bold text-[#0F2942] tracking-tight font-mono">
              Sign in as Site Administrator to manage cohorts
            </h1>
            <p className="text-xs text-[#666666] leading-relaxed">
              {activeRole?.name
                ? `Signed in as ${activeRole.name}. This workspace requires the Site Administrator role.`
                : "Sign in with a Site Administrator account to adjust cohort capacity, pause intake, or update candidate cohort assignments."}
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
        <main className="flex-1 pt-4 pb-4 sm:pb-6 lg:pb-8 px-3 sm:px-4 md:px-6 lg:px-8 max-w-[1720px] mx-auto w-full space-y-4 sm:space-y-6">
          {bannerError && (
            <div
              role="alert"
              className="p-3 bg-[#FFFFFF] border border-[#C92A2A] text-[#C92A2A] text-xs rounded-[2px]"
            >
              {bannerError}
            </div>
          )}
          {bannerSuccess && (
            <div
              role="status"
              className="p-3 bg-[#FFFFFF] border border-[#CBD5E1] text-[#0F2942] text-xs rounded-[2px] flex items-center justify-between gap-2"
            >
              <span>{bannerSuccess}</span>
              <button
                type="button"
                onClick={() => setBannerSuccess("")}
                className="text-[11px] text-[#005670] underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono font-semibold text-[#005670] bg-[#F4F9FA] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px]">
                  Study AURA-2026-ONC
                </span>
                <span className="text-[11px] text-[#666666] font-mono">Site: US-MA-001</span>
              </div>
              <h1 className="text-base sm:text-lg md:text-xl font-bold tracking-tight text-[#0F2942] mt-1.5">
                Cohorts
              </h1>
              <p className="text-xs text-[#666666] mt-0.5">
                Manage cohort capacity, pause or reopen site intake, and record reasons for
                candidate moves.
              </p>
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3">
              <Link
                href="/audit"
                className="flex-1 sm:flex-initial bg-[#FFFFFF] hover:bg-[#F4F9FA] text-[#0F2942] text-xs font-semibold py-2 px-3.5 rounded-[2px] border border-[#CBD5E1] transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#005670]" />
                <span>Audit trail</span>
              </Link>

              <button
                type="button"
                onClick={openSiteFreezeConfirm}
                className={`flex-1 sm:flex-initial text-xs font-semibold py-2 px-3.5 rounded-[2px] border transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] ${
                  siteFrozen
                    ? "bg-[#D97706] text-white border-[#D97706]"
                    : "bg-[#FFFFFF] text-[#0F2942] border-[#CBD5E1] hover:bg-[#F4F9FA]"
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
                className="flex-1 sm:flex-initial bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2 px-4 rounded-[2px] transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh list</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-[#FFFFFF] p-4 sm:p-5 rounded-[2px] border border-[#CBD5E1]">
              <div className="flex items-center justify-between text-[#666666] text-xs font-semibold">
                <span>Site intake</span>
                <Server className="w-4 h-4 text-[#005670]" />
              </div>
              <div className="text-base sm:text-lg font-bold text-[#0F2942] mt-2">
                {siteFrozen ? (
                  <span className="text-[#D97706] flex items-center gap-1.5 font-mono">
                    <AlertTriangle className="w-4 h-4" /> Paused
                  </span>
                ) : (
                  <span className="text-[#28A745] flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-4 h-4" /> Open
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#666666] block mt-1 font-mono">
                Protocol AURA-2026-ONC
              </span>
            </div>

            <div className="bg-[#FFFFFF] p-4 sm:p-5 rounded-[2px] border border-[#CBD5E1]">
              <div className="flex items-center justify-between text-[#666666] text-xs font-semibold">
                <span>Active enrolled</span>
                <Users className="w-4 h-4 text-[#005670]" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#0F2942] mt-2 tabular-nums">
                {candidates.filter((c) => c.status === "Active").length}
              </div>
              <span className="text-[11px] text-[#666666] block mt-1">Status: Active</span>
            </div>

            <div className="bg-[#FFFFFF] p-4 sm:p-5 rounded-[2px] border border-[#CBD5E1]">
              <div className="flex items-center justify-between text-[#666666] text-xs font-semibold">
                <span>Screening</span>
                <Sliders className="w-4 h-4 text-[#005670]" />
              </div>
              <div className="text-2xl font-bold font-mono text-[#005670] mt-2 tabular-nums">
                {candidates.filter((c) => c.status === "Screening").length}
              </div>
              <span className="text-[11px] text-[#666666] block mt-1">Awaiting review</span>
            </div>

            <div className="bg-[#FFFFFF] p-4 sm:p-5 rounded-[2px] border border-[#CBD5E1]">
              <div className="flex items-center justify-between text-[#666666] text-xs font-semibold">
                <span>Biomarker counts</span>
                <ShieldAlert className="w-4 h-4 text-[#005670]" />
              </div>
              <div className="text-sm font-bold font-mono text-[#0F2942] mt-2 tabular-nums">
                HER2+: {her2PositiveCount}, EGFR mutated: {egfrMutatedCount}
              </div>
              <span className="text-[11px] text-[#666666] block mt-1">
                Pending/Archived:{" "}
                {
                  candidates.filter((c) => c.status === "Pending" || c.status === "Archived")
                    .length
                }
              </span>
            </div>
          </div>

          <div className="border-b border-[#CBD5E1] flex items-center gap-4 sm:gap-6 text-xs font-semibold overflow-x-auto no-scrollbar whitespace-nowrap">
            <button
              type="button"
              onClick={() => setActiveTab("cohorts")}
              className={`pb-2.5 transition-colors flex items-center gap-2 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px] ${
                activeTab === "cohorts"
                  ? "border-b-2 border-[#005670] text-[#005670]"
                  : "text-[#666666] hover:text-[#005670]"
              }`}
            >
              <Layers className="w-4 h-4" />
              Cohorts ({cohorts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("team")}
              className={`pb-2.5 transition-colors flex items-center gap-2 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px] ${
                activeTab === "team"
                  ? "border-b-2 border-[#005670] text-[#005670]"
                  : "text-[#666666] hover:text-[#005670]"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Staff access ({teamMembers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("candidates")}
              className={`pb-2.5 transition-colors flex items-center gap-2 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px] ${
                activeTab === "candidates"
                  ? "border-b-2 border-[#005670] text-[#005670]"
                  : "text-[#666666] hover:text-[#005670]"
              }`}
            >
              <FileSpreadsheet className="w-4 h-4" />
              Candidates ({candidates.length})
            </button>
          </div>

          {activeTab === "cohorts" && (
            <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1] space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {cohorts.map((cohort) => {
                  const enrolled = candidates.filter(
                    (c) => matchesCohort(c.cohort, cohort) && c.status === "Active"
                  ).length;
                  const remaining = Math.max(0, cohort.quota - enrolled);
                  const percentage = Math.min(100, Math.round((enrolled / cohort.quota) * 100));

                  return (
                    <div
                      key={cohort.id}
                      className="p-4 sm:p-5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <span className="text-xs font-bold text-[#0F2942]">{cohort.name}</span>
                          <span
                            className={`text-[10px] font-semibold font-mono px-1.5 py-0.5 rounded-[2px] flex-shrink-0 ${
                              cohort.status === "Recruiting"
                                ? "bg-[#FFFFFF] text-[#28A745] border border-[#CBD5E1]"
                                : "bg-[#D97706] text-white"
                            }`}
                          >
                            {cohort.status}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#666666] block mt-0.5">
                          {cohort.indication}
                        </span>

                        <div className="mt-4">
                          <div className="flex justify-between text-[11px] font-mono text-[#666666] mb-1.5 tabular-nums">
                            <span>Enrolled (Active) / Capacity</span>
                            <span>
                              {enrolled} / {cohort.quota} ({remaining} left)
                            </span>
                          </div>
                          <div className="w-full bg-[#CBD5E1] h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full transition-all duration-500 ${
                                percentage > 85 ? "bg-[#D97706]" : "bg-[#005670]"
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-[#CBD5E1] flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1 font-mono tabular-nums">
                          <span className="text-[11px] text-[#666666]">Capacity:</span>
                          <button
                            type="button"
                            onClick={() => openQuotaConfirm(cohort.id, -5)}
                            className="w-6 h-6 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] flex items-center justify-center hover:bg-[#F4F9FA] font-bold text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                          >
                            -
                          </button>
                          <span className="px-1 font-bold text-[#0F2942]">{cohort.quota}</span>
                          <button
                            type="button"
                            onClick={() => openQuotaConfirm(cohort.id, 5)}
                            className="w-6 h-6 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] flex items-center justify-center hover:bg-[#F4F9FA] font-bold text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => openCohortLockConfirm(cohort.id)}
                          className="text-[11px] font-semibold text-[#005670] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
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

          {activeTab === "team" && (
            <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1] space-y-4">
              <div className="w-full overflow-x-auto rounded-[2px] border border-[#CBD5E1]">
                <table className="w-full min-w-[700px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#F4F9FA] text-[#666666] font-mono text-[11px]">
                      <th className="py-2.5 px-3 font-semibold">ID</th>
                      <th className="py-2.5 px-3 font-semibold">Role</th>
                      <th className="py-2.5 px-3 font-semibold">Email</th>
                      <th className="py-2.5 px-3 font-semibold">Can update status</th>
                      <th className="py-2.5 px-3 font-semibold">Audit export</th>
                      <th className="py-2.5 px-3 font-semibold">Account</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CBD5E1] font-mono text-[11px] bg-[#FFFFFF]">
                    {teamMembers.map((member) => (
                      <tr key={member.id} className="hover:bg-[#F4F9FA]">
                        <td className="py-3 px-3 text-[#666666]">{member.id}</td>
                        <td className="py-3 px-3 font-semibold font-sans text-[#0F2942]">
                          {member.role}
                        </td>
                        <td className="py-3 px-3 text-[#666666]">{member.email}</td>
                        <td className="py-3 px-3 font-sans">
                          {member.canApprove ? (
                            <span className="text-[#28A745] font-semibold text-[11px]">Yes</span>
                          ) : (
                            <span className="text-[#666666] text-[11px]">No</span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-sans">
                          {member.canExportAudit ? "Allowed" : "Not allowed"}
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <span className="bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px] font-semibold text-[10px] font-mono">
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

          {activeTab === "candidates" && (
            <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1] space-y-4">
              <div className="w-full overflow-x-auto rounded-[2px] border border-[#CBD5E1]">
                <table className="w-full min-w-[820px] text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#CBD5E1] bg-[#F4F9FA] text-[#666666] font-mono text-[11px]">
                      <th className="py-2.5 px-3 font-semibold">Subject ID</th>
                      <th className="py-2.5 px-3 font-semibold">Candidate &amp; diagnosis</th>
                      <th className="py-2.5 px-3 font-semibold">Cohort</th>
                      <th className="py-2.5 px-3 font-semibold">Oncology biomarkers</th>
                      <th className="py-2.5 px-3 font-semibold">Status</th>
                      <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#CBD5E1] font-mono text-[11px] bg-[#FFFFFF]">
                    {candidates.map((c) => (
                      <tr key={c.patientId} className="hover:bg-[#F4F9FA]">
                        <td className="py-3 px-3 font-bold text-[#0F2942]">{c.patientId}</td>
                        <td className="py-3 px-3 font-semibold font-sans text-[#0F2942]">
                          {c.name}
                          <span className="block text-[10px] text-[#666666] font-mono">
                            {c.indication}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-sans text-[#666666]">
                          {c.cohort || "Cohort B-1: Solid Tumors (50mg)"}
                        </td>
                        <td className="py-3 px-3 text-[#0F2942] tabular-nums">
                          HER2: {c.biomarkers?.her2Status ?? "—"} · EGFR:{" "}
                          {c.biomarkers?.egfrMutation ?? "—"} · PD-L1:{" "}
                          {c.biomarkers?.pdl1Percent ?? "—"}% · ECOG:{" "}
                          {c.biomarkers?.ecogStatus ?? "—"} · {c.biomarkers?.cancerStage ?? "—"}
                        </td>
                        <td className="py-3 px-3 font-sans">
                          <span
                            className={`px-2 py-0.5 rounded-[2px] text-[10px] font-semibold font-mono ${
                              c.status === "Active"
                                ? "bg-[#F4F9FA] text-[#28A745] border border-[#CBD5E1]"
                                : c.status === "Archived"
                                ? "bg-[#F4F9FA] text-[#666666] border border-[#CBD5E1]"
                                : "bg-[#F4F9FA] text-[#D97706] border border-[#CBD5E1]"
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
                                className="text-[11px] font-semibold text-[#0F2942] hover:text-[#005670] border border-[#CBD5E1] px-2 py-1 rounded-[2px] hover:bg-[#F4F9FA] flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                              >
                                <ArrowRightLeft className="w-3 h-3" />
                                Move cohort
                              </button>
                              <button
                                type="button"
                                onClick={() => openArchiveModal(c)}
                                className="text-[11px] font-semibold text-[#C92A2A] hover:underline border border-[#CBD5E1] px-2 py-1 rounded-[2px] hover:bg-[#F4F9FA] flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                              >
                                <Archive className="w-3 h-3" />
                                Archive
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#666666] italic font-mono">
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

          {pendingConfigChange && (
            <div className="fixed inset-0 bg-[#0F2942]/40 flex items-center justify-center p-3 sm:p-4 z-50">
              <div className="bg-[#FFFFFF] border border-[#CBD5E1] max-w-lg w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-[2px] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                  <div className="flex items-center gap-2">
                    <FileSignature className="w-4 h-4 text-[#005670]" />
                    <span className="text-xs font-semibold text-[#0F2942] font-mono">
                      Review change before saving
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingConfigChange(null)}
                    aria-label="Close configuration confirmation"
                    className="text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] text-xs space-y-1.5 font-mono">
                  <div>
                    Scope: <strong className="text-[#0F2942]">{pendingConfigChange.scope}</strong>
                  </div>
                  <div>
                    Before → After:{" "}
                    <span className="text-[#0F2942]">{pendingConfigChange.beforeLabel}</span> →{" "}
                    <span className="text-[#005670] font-bold">
                      {pendingConfigChange.afterLabel}
                    </span>
                  </div>
                  <div className="font-sans text-[#666666] pt-1">
                    <strong>Effect:</strong> {pendingConfigChange.impact}
                  </div>
                  <div className="pt-1 border-t border-[#CBD5E1] text-[11px]">
                    Role: <strong className="text-[#0F2942]">Site Administrator</strong> · Time:{" "}
                    {new Date().toLocaleString()}
                  </div>
                </div>

                <form onSubmit={handleConfirmConfigChange} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#666666] mb-1 font-mono">
                      Reason for change (required)
                    </label>
                    <textarea
                      rows={3}
                      value={configReason}
                      onChange={(e) => setConfigReason(e.target.value)}
                      placeholder="Enter the reason for this change..."
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2.5 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                      required
                    />
                  </div>

                  {configError && (
                    <div
                      role="alert"
                      className="p-2.5 bg-[#FFFFFF] border border-[#C92A2A] text-[#C92A2A] text-xs rounded-[2px]"
                    >
                      {configError}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#CBD5E1]">
                    <button
                      type="button"
                      onClick={() => setPendingConfigChange(null)}
                      className="px-3 py-2 text-xs text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingConfig}
                      className="bg-[#005670] hover:bg-[#00A8B5] text-white px-4 py-2 rounded-[2px] text-xs font-semibold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                    >
                      {submittingConfig ? "Saving..." : "Save change"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {modalMode && selectedCandidate && (
            <div className="fixed inset-0 bg-[#0F2942]/40 flex items-center justify-center p-3 sm:p-4 z-50">
              <div className="bg-[#FFFFFF] border border-[#CBD5E1] max-w-lg w-full max-h-[92vh] overflow-y-auto p-4 sm:p-6 rounded-[2px] space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
                  <div className="flex items-center gap-2">
                    <FileSignature className="w-4 h-4 text-[#005670]" />
                    <span className="text-xs font-semibold text-[#0F2942] font-mono">
                      {modalMode === "reassign"
                        ? "Move candidate cohort"
                        : "Archive candidate"}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setModalMode(null)}
                    aria-label="Close cohort action dialog"
                    className="text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-3 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] text-xs space-y-1 font-mono">
                  <div>
                    Subject ID:{" "}
                    <strong className="text-[#0F2942]">{selectedCandidate.patientId}</strong> (
                    {selectedCandidate.name})
                  </div>
                  <div>
                    Before → After:{" "}
                    <span className="text-[#005670] font-bold">
                      {modalMode === "reassign"
                        ? `${selectedCandidate.cohort} → ${targetCohort}`
                        : `${selectedCandidate.status} → Archived`}
                    </span>
                  </div>
                  <div>
                    Role: <span className="text-[#0F2942]">Site Administrator</span> · Time:{" "}
                    {new Date().toLocaleString()}
                  </div>
                </div>

                <form onSubmit={handleExecuteRegulatoryAction} className="space-y-4 text-xs">
                  {modalMode === "reassign" && (
                    <div>
                      <label className="block text-[11px] font-semibold text-[#666666] mb-1 font-mono">
                        Destination cohort
                      </label>
                      <select
                        value={targetCohort}
                        onChange={(e) => setTargetCohort(e.target.value)}
                        className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3 py-2 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                      >
                        <option value="Cohort B-1: Solid Tumors (50mg)">
                          Cohort B-1: Solid Tumors (50mg)
                        </option>
                        <option value="Cohort B-2: Metastatic Melanoma (100mg)">
                          Cohort B-2: Metastatic Melanoma (100mg)
                        </option>
                        <option value="Cohort B-3: EGFR Targeted (200mg)">
                          Cohort B-3: EGFR Targeted (200mg)
                        </option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-[#666666] mb-1 font-mono">
                      Reason for change (required)
                    </label>
                    <textarea
                      rows={3}
                      value={auditReason}
                      onChange={(e) => setAuditReason(e.target.value)}
                      placeholder="Enter the reason for this change..."
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2.5 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                      required
                    />
                  </div>

                  {actionError && (
                    <div
                      role="alert"
                      className="p-2.5 bg-[#FFFFFF] border border-[#C92A2A] text-[#C92A2A] text-xs rounded-[2px]"
                    >
                      {actionError}
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#CBD5E1]">
                    <button
                      type="button"
                      onClick={() => setModalMode(null)}
                      className="px-3 py-2 text-xs text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingAudit}
                      className="bg-[#005670] hover:bg-[#00A8B5] text-white px-4 py-2 rounded-[2px] text-xs font-semibold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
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