"use client";

import { useState, useEffect } from "react";
import {
  Check,
  CheckCircle2,
  Printer,
  X,
  FileSignature,
  AlertTriangle,
} from "lucide-react";
import { auraFetch } from "@/lib/api";

export default function PatientDossier({
  patient,
  currentUser: propUser,
  onUpdateStatus,
  onToggleChecklist,
}) {
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [sigModalOpen, setSigModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState("");
  const [sigReason, setSigReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verifiedUser, setVerifiedUser] = useState(propUser || null);

  useEffect(() => {
    if (propUser) {
      setVerifiedUser(propUser);
      return;
    }

    const fetchSession = async () => {
      try {
        const res = await auraFetch("/auth/me");
        if (res?.success && res?.user) {
          setVerifiedUser(res.user);
        } else {
          setVerifiedUser(null);
        }
      } catch {
        setVerifiedUser(null);
      }
    };

    fetchSession();
  }, [propUser]);

  const activeUser = propUser || verifiedUser;
  const isDoctor = String(activeUser?.role || "").toUpperCase() === "INVESTIGATOR";

  if (!patient) {
    return (
      <div className="col-span-12 lg:col-span-4 bg-[#FFFFFF] p-6 rounded-[2px] border border-[#E8E0D4] flex items-center justify-center text-xs text-[#9E9484]">
        Select a candidate to view dossier
      </div>
    );
  }

  const rawUpdatedAt = patient.updatedAt || patient.lastUpdated || patient.createdAt;
  const parsedDate = rawUpdatedAt ? new Date(rawUpdatedAt) : null;
  const hasValidDate = parsedDate && !Number.isNaN(parsedDate.getTime());
  const telemetryAgeMs = hasValidDate ? Date.now() - parsedDate.getTime() : null;
  const isTelemetryStale =
    patient.telemetryConnected === false ||
    (telemetryAgeMs !== null && telemetryAgeMs > 15 * 60 * 1000) ||
    String(patient.lastUpdated || "").toLowerCase().includes("hours");

  const updatedLabel = hasValidDate
    ? parsedDate.toLocaleString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : String(patient.lastUpdated || "Timestamp not recorded");

  const handleOpenSigModal = (status) => {
    if (!isDoctor) return;
    setTargetStatus(status);
    setSigReason(
      status === "Active"
        ? "Eligibility criteria and recorded values reviewed for Phase II progression."
        : "Placed on hold pending further review."
    );
    setSigModalOpen(true);
  };

  const handleCommitStatus = async (e) => {
    e.preventDefault();
    if (!sigReason.trim()) return;
    setIsSubmitting(true);
    try {
      if (onUpdateStatus) {
        await onUpdateStatus(patient.patientId, targetStatus, sigReason.trim());
      }
      setSigModalOpen(false);
    } catch (err) {
      console.error("[AURA-DOSSIER] Mutation commit error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const checklistItems = [
    { key: "ageVerified", label: "Age 18–75 verified" },
    { key: "biomarkerVerified", label: "Biomarker result recorded (EGFR or HER2)" },
    { key: "priorTherapyCompleted", label: "Prior standard therapy completed" },
    { key: "noBrainMetastases", label: "No active brain metastases" },
  ];

  const historyEntries = Array.isArray(patient.history)
    ? patient.history
    : [
        {
          id: "current-state",
          summary: `Current status: ${patient.status || "Screening"}`,
          actor: patient.reviewer || patient.owner || "Study record",
          timestamp: updatedLabel,
        },
      ];

  return (
    <div className="w-full bg-[#FFFFFF] p-4 sm:p-5 rounded-[2px] border border-[#E8E0D4] flex flex-col justify-between sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto space-y-5 sm:space-y-6">
      <div className="space-y-5 sm:space-y-6">
        {/* 1. Identity & Status */}
        <div className="space-y-3 border-b border-[#E8E0D4] pb-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
              Candidate Dossier
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase rounded-[2px] bg-[#FAF7F2] border border-[#E8E0D4] text-[#1C1917]">
              {patient.status || "Screening"}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[2px] bg-[#E8E0D4] flex items-center justify-center font-bold text-sm sm:text-base text-[#1C1917] border border-[#D96538]/30 shrink-0">
              {patient.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-sm text-[#1C1917] truncate">
                {patient.name}, {patient.age} yrs
              </h4>
              <span className="text-xs text-[#9E9484] font-mono block truncate">
                ID: {patient.patientId} · {patient.cohort || "Cohort B-1"}
              </span>
              <span className="text-[11px] text-[#D96538] font-medium block mt-0.5 truncate">
                {patient.indication}
              </span>
            </div>
          </div>
        </div>

        {/* 2. Eligibility Evidence */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] mb-3">
            Eligibility evidence
          </h4>
          <div className="space-y-2.5">
            {checklistItems.map((item) => {
              const checked = Boolean(patient.inclusionChecklist?.[item.key]);

              if (isDoctor) {
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onToggleChecklist && onToggleChecklist(item.key)}
                    className="w-full flex items-center gap-2.5 cursor-pointer text-xs text-left group select-none focus:outline-none focus:ring-2 focus:ring-[#D96538] rounded-[2px]"
                  >
                    <div
                      className={`w-4 h-4 rounded-[2px] border flex items-center justify-center transition-colors shrink-0 ${
                        checked
                          ? "bg-[#477955] border-[#477955] text-white"
                          : "border-[#E8E0D4] bg-[#FAF7F2] group-hover:border-[#D96538]"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className={checked ? "text-[#1C1917] font-medium" : "text-[#786E5E]"}>
                      {item.label}
                    </span>
                  </button>
                );
              }

              return (
                <div key={item.key} className="flex items-center gap-2.5 text-xs select-none">
                  <div
                    className={`w-4 h-4 rounded-[2px] border flex items-center justify-center shrink-0 ${
                      checked
                        ? "bg-[#477955]/15 border-[#477955]/40 text-[#477955]"
                        : "border-[#E8E0D4] bg-[#FAF7F2] text-gray-400"
                    }`}
                  >
                    {checked ? <Check className="w-3 h-3 stroke-[2.5]" /> : "—"}
                  </div>
                  <span className={checked ? "text-[#1C1917] font-medium" : "text-[#786E5E]"}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Vitals & Telemetry */}
        <div className="bg-[#FAF7F2] p-3.5 sm:p-4 rounded-[2px] border border-[#E8E0D4] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isTelemetryStale ? "bg-[#C58B39]" : "bg-[#477955]"
                }`}
              />
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#786E5E]">
                Vitals · {patient.vitals?.source || "Simulated feed (Lead II)"}
              </span>
            </div>
            <span
              className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[2px] ${
                isTelemetryStale
                  ? "bg-[#C58B39]/15 text-[#8A5A12] border border-[#C58B39]/40"
                  : "text-[#477955] bg-[#477955]/10"
              }`}
            >
              {isTelemetryStale ? "STALE / SIMULATED" : "RECORDED"}
            </span>
          </div>

          {isTelemetryStale && (
            <div className="p-2 bg-[#C58B39]/10 border border-[#C58B39]/30 rounded-[2px] text-[10px] text-[#786E5E] flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-[#8A5A12] shrink-0" />
              <span>
                Telemetry is simulated or older than recent live sync ({updatedLabel}). Verify live
                measurements before acting.
              </span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="bg-white p-2 rounded-[2px] border border-[#E8E0D4]">
              <span className="text-[10px] text-[#786E5E] block font-medium">Heart rate</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#1C1917] tabular-nums">
                {patient.vitals?.heartRate || 72}{" "}
                <span className="text-[9px] sm:text-[10px] text-[#786E5E] font-normal">bpm</span>
              </span>
              <span className="text-[9px] text-[#9E9484] font-mono block">Ref: 60–100 bpm</span>
            </div>
            <div className="bg-white p-2 rounded-[2px] border border-[#E8E0D4]">
              <span className="text-[10px] text-[#786E5E] block font-medium">Temp</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#1C1917] tabular-nums">
                {patient.vitals?.temp || "98.6°F"}
              </span>
              <span className="text-[9px] text-[#9E9484] font-mono block">Ref: 97.8–99.1°F</span>
            </div>
            <div className="bg-white p-2 rounded-[2px] border border-[#E8E0D4]">
              <span className="text-[10px] text-[#786E5E] block font-medium">BP</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#1C1917] tabular-nums">
                {patient.vitals?.bp || "120/80"}
              </span>
              <span className="text-[9px] text-[#9E9484] font-mono block">mmHg · &lt;130/85</span>
            </div>
          </div>

          <div className="text-[10px] font-mono text-[#786E5E] flex items-center justify-between pt-0.5">
            <span>Recorded: {updatedLabel}</span>
            <span>Source: {patient.vitals?.source || "Simulated stream"}</span>
          </div>
        </div>

        {/* 4. Record History */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
            Record history
          </h4>
          <div className="space-y-1.5 text-[11px] bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2.5">
            {historyEntries.map((entry, idx) => (
              <div
                key={entry.id || idx}
                className="flex flex-col gap-0.5 pb-1.5 last:pb-0 border-b last:border-b-0 border-[#E8E0D4]/70"
              >
                <span className="font-semibold text-[#1C1917]">{entry.summary}</span>
                <span className="text-[10px] font-mono text-[#786E5E]">
                  {entry.actor} · {entry.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Persistent Decision & Print Actions */}
      <div className="space-y-2 pt-3 border-t border-[#E8E0D4]">
        {isDoctor ? (
          <div className="flex items-center gap-2">
            {patient.status === "Active" ? (
              <>
                <div className="flex-1 bg-[#477955]/10 text-[#477955] border border-[#477955]/30 py-2 px-2.5 rounded-[2px] text-xs font-semibold text-center flex items-center justify-center gap-1.5 truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Active</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Pending")}
                  className="bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shrink-0"
                >
                  Set Pending
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Active")}
                  className="flex-1 bg-[#D96538] hover:bg-[#C2542B] text-white py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shadow-sm truncate"
                >
                  Mark Active
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Pending")}
                  className="bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shrink-0"
                >
                  Set Pending
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="p-2.5 bg-[#FAF7F2] border border-[#E8E0D4] text-[10px] font-mono text-[#786E5E] text-center rounded-[2px]">
            Investigator role is required to change candidate status.
          </div>
        )}

        <button
          type="button"
          onClick={() => setPrintModalOpen(true)}
          disabled={!patient}
          className="w-full bg-[#FAF7F2] hover:bg-[#E8E0D4] text-[#1C1917] border border-[#E8E0D4] py-2 px-3 rounded-[2px] text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <Printer className="w-3.5 h-3.5 text-[#D96538]" />
          <span>Print dossier</span>
        </button>
      </div>

      {/* Electronic Status Confirmation Modal */}
      {sigModalOpen && isDoctor && (
        <div className="fixed inset-0 z-50 bg-black/50 p-4 flex items-center justify-center">
          <div className="bg-white border border-[#E8E0D4] max-w-md w-full p-5 sm:p-6 rounded-[2px] shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D4]">
              <div className="flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-[#D96538]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-mono">
                  Confirm status update
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSigModalOpen(false)}
                className="text-[#9E9484] hover:text-[#1C1917]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] text-xs space-y-1 font-mono">
              <div>
                Candidate ID: <strong className="text-[#1C1917]">{patient.patientId}</strong> (
                {patient.name})
              </div>
              <div>
                New status: <span className="text-[#477955] font-bold">{targetStatus}</span>
              </div>
              <div>
                Signer: <span className="text-[#1C1917]">{activeUser?.name || "Investigator"}</span>
              </div>
              <div>
                Meaning: <span className="text-[#1C1917]">Investigator status decision</span>
              </div>
              <div>
                Date &amp; time:{" "}
                <span className="text-[#1C1917]">{new Date().toLocaleString()}</span>
              </div>
            </div>

            <form onSubmit={handleCommitStatus} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[#786E5E] uppercase tracking-wider mb-1 font-mono">
                  Reason for update (required)
                </label>
                <textarea
                  rows={3}
                  value={sigReason}
                  onChange={(e) => setSigReason(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2.5 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E0D4]">
                <button
                  type="button"
                  onClick={() => setSigModalOpen(false)}
                  className="px-3 py-2 text-xs text-[#786E5E] hover:text-[#1C1917]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#1C1917] hover:bg-[#D96538] text-white px-4 py-2 rounded-[2px] text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Saving..." : "Save status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Candidate Dossier Modal */}
      {printModalOpen && patient && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4 sm:p-6 flex items-start justify-center pt-20 sm:pt-24 pb-12">
          <style
            dangerouslySetInnerHTML={{
              __html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #printable-dossier, #printable-dossier * {
                visibility: visible !important;
                color: #000000 !important;
                background: #ffffff !important;
              }
              #printable-dossier {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                margin: 0 !important;
                padding: 20px !important;
                border: none !important;
                box-shadow: none !important;
              }
            }
          `,
            }}
          />

          <div
            id="printable-dossier"
            className="bg-white border border-[#E8E0D4] max-w-2xl w-full max-h-[82vh] overflow-y-auto p-5 sm:p-8 rounded-[2px] shadow-2xl space-y-5 sm:space-y-6"
          >
            <div className="flex items-start justify-between border-b border-[#E8E0D4] pb-3 sm:pb-4 gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] font-mono font-bold text-[#1C1917] uppercase tracking-wider bg-[#FAF7F2] border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
                    Protocol AURA-2026-ONC
                  </span>
                  <span className="text-[10px] font-mono text-[#786E5E]">Site: US-MA-001</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold uppercase tracking-tight text-[#1C1917] mt-1.5">
                  Candidate Dossier Summary
                </h2>
                <p className="text-xs text-[#786E5E] mt-0.5">
                  Printed {new Date().toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="text-[#9E9484] hover:text-[#1C1917] print:hidden p-1.5 transition-colors rounded-[2px] hover:bg-[#FAF7F2] shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF7F2] p-3 sm:p-4 border border-[#E8E0D4] rounded-[2px] text-xs font-mono">
              <div>
                <span className="text-[10px] text-[#786E5E] uppercase block">Candidate ID</span>
                <strong className="text-[#1C1917] text-xs sm:text-sm">{patient.patientId}</strong>
              </div>
              <div>
                <span className="text-[10px] text-[#786E5E] uppercase block">Name</span>
                <strong className="text-[#1C1917] text-xs sm:text-sm font-sans">
                  {patient.name}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-[#786E5E] uppercase block">Age &amp; Sex</span>
                <span className="text-[#1C1917]">
                  {patient.age} yrs · {patient.gender}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#786E0D] uppercase block">Cohort / Status</span>
                <span className="text-[#1C1917] font-bold">
                  {patient.cohort || "Cohort B-1"} · {patient.status}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#786E5E]">
                Biomarkers &amp; Vitals
              </h3>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-xs">
                <div className="p-2.5 sm:p-3 border border-[#E8E0D4] rounded-[2px]">
                  <span className="text-[10px] text-[#786E5E] uppercase block">HbA1c</span>
                  <span className="text-sm sm:text-base font-bold font-mono text-[#1C1917] tabular-nums">
                    {patient.biomarkers?.hba1c ?? 72}%
                  </span>
                </div>
                <div className="p-2.5 sm:p-3 border border-[#E8E0D4] rounded-[2px]">
                  <span className="text-[10px] text-[#786E5E] uppercase block">Glucose</span>
                  <span className="text-sm sm:text-base font-bold font-mono text-[#1C1917] tabular-nums">
                    {patient.biomarkers?.glucose ?? 95} mg/dL
                  </span>
                </div>
                <div className="p-2.5 sm:p-3 border border-[#E8E0D4] rounded-[2px]">
                  <span className="text-[10px] text-[#786E5E] uppercase block">EGFR</span>
                  <span className="text-sm sm:text-base font-bold font-mono text-[#1C1917] tabular-nums">
                    {patient.biomarkers?.egfr ?? 80}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#786E5E]">
                Eligibility Checklist
              </h3>
              <div className="space-y-1.5 border border-[#E8E0D4] p-3 rounded-[2px] font-mono text-[10px] sm:text-[11px]">
                {checklistItems.map((item) => (
                  <div key={item.key} className="flex items-center justify-between">
                    <span>{item.label}</span>
                    <span className="font-bold">
                      {patient.inclusionChecklist?.[item.key] ? "Yes" : "No"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-3 sm:pt-4 border-t border-[#E8E0D4] grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 text-xs">
              <div>
                <span className="text-[10px] text-[#786E5E] uppercase block">
                  Signer &amp; Meaning
                </span>
                <div className="mt-2 border-b border-[#1C1917]/30 pb-1 font-mono text-[11px]">
                  {activeUser?.name || "Investigator"} · Status review
                </div>
              </div>
              <div>
                <span className="text-[10px] text-[#786E5E] uppercase block">
                  Date &amp; Time
                </span>
                <div className="mt-2 border-b border-[#1C1917]/30 pb-1 font-mono text-[11px]">
                  {new Date().toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-[#E8E0D4] print:hidden">
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="px-3.5 py-2 text-xs text-[#786E5E] hover:text-[#1C1917] font-semibold transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-[#1C1917] hover:bg-[#D96538] text-white px-4 py-2 rounded-[2px] text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}