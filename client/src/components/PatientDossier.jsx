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
      <div className="col-span-12 lg:col-span-4 bg-[#FFFFFF] p-6 rounded-[2px] border border-[#CBD5E1] flex items-center justify-center text-xs text-[#666666]">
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
    String(patient.lastUpdated || "").toLowerCase().includes("hours") ||
    String(patient.vitals?.status || "").toUpperCase().includes("DEMO");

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
        ? "Eligibility criteria and recorded oncology values reviewed for cohort progression."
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
    { key: "ageVerified", label: "Age 18–90 verified" },
    { key: "biomarkerVerified", label: "Oncology biomarker panel recorded (HER2 / EGFR / PD-L1)" },
    { key: "priorTherapyCompleted", label: "Prior standard therapy completed" },
    { key: "noBrainMetastases", label: "No active brain metastases" },
  ];

  const historyEntries = Array.isArray(patient.history)
    ? patient.history
    : [
        {
          id: "current-state",
          summary: `Current status: ${patient.status || "Screening"}`,
          actor: "Principal Investigator",
          timestamp: updatedLabel,
        },
      ];

  const biomarkers = patient.biomarkers || {};

  return (
    <div className="w-full bg-[#FFFFFF] p-4 sm:p-5 rounded-[2px] border border-[#CBD5E1] flex flex-col justify-between sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto space-y-5 sm:space-y-6">
      <div className="space-y-5 sm:space-y-6">
        {/* 1. Identity & Status */}
        <div className="space-y-3 border-b border-[#CBD5E1] pb-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-wider text-[#0F2942] uppercase font-mono">
              Candidate dossier
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold uppercase rounded-[2px] bg-[#F4F9FA] border border-[#CBD5E1] text-[#0F2942]">
              {patient.status || "Screening"}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[2px] bg-[#F4F9FA] flex items-center justify-center font-bold text-sm sm:text-base text-[#005670] border border-[#CBD5E1] shrink-0 font-mono">
              {(patient.name || "CA").slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-sm text-[#0F2942] truncate">
                {patient.name || "Candidate"}, {patient.age} yrs
              </h4>
              <span className="text-xs text-[#666666] font-mono block truncate">
                ID: {patient.patientId} · {patient.cohort || "Cohort B-1: Solid Tumors (50mg)"}
              </span>
              <span className="text-[11px] text-[#005670] font-semibold block mt-0.5 truncate">
                {patient.indication}
              </span>
              <span className="text-[10px] font-mono text-[#666666] block mt-0.5">
                Owner: Principal Investigator
              </span>
            </div>
          </div>
        </div>

        {/* 2. Oncology Biomarkers */}
        <div className="bg-[#F4F9FA] p-3 rounded-[2px] border border-[#CBD5E1] space-y-2 text-xs font-mono">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold tracking-wider text-[#666666] uppercase">
              Oncology biomarkers
            </span>
            <span className="text-[10px] font-bold text-[#0F2942]">
              {biomarkers.cancerStage || "Stage II"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="bg-[#FFFFFF] p-2 rounded-[2px] border border-[#CBD5E1]">
              <span className="text-[10px] text-[#666666] block">HER2 Status</span>
              <strong className="text-[#0F2942]">{biomarkers.her2Status || "Negative"}</strong>
            </div>
            <div className="bg-[#FFFFFF] p-2 rounded-[2px] border border-[#CBD5E1]">
              <span className="text-[10px] text-[#666666] block">EGFR Mutation</span>
              <strong className="text-[#0F2942]">{biomarkers.egfrMutation || "No"}</strong>
            </div>
            <div className="bg-[#FFFFFF] p-2 rounded-[2px] border border-[#CBD5E1]">
              <span className="text-[10px] text-[#666666] block">PD-L1 (%)</span>
              <strong className="text-[#0F2942]">{biomarkers.pdl1Percent ?? 0}%</strong>
            </div>
            <div className="bg-[#FFFFFF] p-2 rounded-[2px] border border-[#CBD5E1]">
              <span className="text-[10px] text-[#666666] block">ECOG Status</span>
              <strong className="text-[#0F2942]">{biomarkers.ecogStatus ?? 0}</strong>
            </div>
          </div>
        </div>

        {/* 3. Eligibility Evidence */}
        <div>
          <h4 className="text-xs font-semibold tracking-wider text-[#0F2942] uppercase font-mono mb-3">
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
                    className="w-full flex items-center gap-2.5 cursor-pointer text-xs text-left group select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                  >
                    <div
                      className={`w-4 h-4 rounded-[2px] border flex items-center justify-center transition-colors shrink-0 ${
                        checked
                          ? "bg-[#28A745] border-[#28A745] text-white"
                          : "border-[#CBD5E1] bg-[#F4F9FA] group-hover:border-[#005670]"
                      }`}
                    >
                      {checked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className={checked ? "text-[#0F2942] font-medium" : "text-[#666666]"}>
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
                        ? "bg-[#F4F9FA] border-[#CBD5E1] text-[#28A745]"
                        : "border-[#CBD5E1] bg-[#F4F9FA] text-[#666666]"
                    }`}
                  >
                    {checked ? <Check className="w-3 h-3 stroke-[2.5]" /> : "—"}
                  </div>
                  <span className={checked ? "text-[#0F2942] font-medium" : "text-[#666666]"}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Simulated Vitals & ECG (DEMO DATA) */}
        <div className="bg-[#F4F9FA] p-3.5 sm:p-4 rounded-[2px] border border-[#CBD5E1] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  isTelemetryStale ? "bg-[#D97706]" : "bg-[#28A745]"
                }`}
              />
              <span className="text-[10px] font-semibold tracking-wider text-[#666666] uppercase font-mono">
                Vitals &amp; ECG · DEMO DATA
              </span>
            </div>
            <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[2px] bg-[#FFFFFF] text-[#D97706] border border-[#CBD5E1]">
              DEMO DATA
            </span>
          </div>

          <div className="p-2 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] text-[10px] text-[#666666] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
            <span>
              DEMO DATA: Simulated vitals and ECG preview ({updatedLabel}). Not live patient
              telemetry.
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="bg-[#FFFFFF] p-2 rounded-[2px] border border-[#CBD5E1]">
              <span className="text-[10px] text-[#666666] block font-medium">Heart rate</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#0F2942] tabular-nums">
                {patient.vitals?.heartRate || 72}{" "}
                <span className="text-[9px] sm:text-[10px] text-[#666666] font-normal">bpm</span>
              </span>
              <span className="text-[9px] text-[#D97706] font-mono block">DEMO DATA</span>
            </div>
            <div className="bg-[#FFFFFF] p-2 rounded-[2px] border border-[#CBD5E1]">
              <span className="text-[10px] text-[#666666] block font-medium">Temp</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#0F2942] tabular-nums">
                {patient.vitals?.temp || "98.6°F"}
              </span>
              <span className="text-[9px] text-[#D97706] font-mono block">DEMO DATA</span>
            </div>
            <div className="bg-[#FFFFFF] p-2 rounded-[2px] border border-[#CBD5E1]">
              <span className="text-[10px] text-[#666666] block font-medium">BP</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#0F2942] tabular-nums">
                {patient.vitals?.bp || "120/80"}
              </span>
              <span className="text-[9px] text-[#D97706] font-mono block">DEMO DATA</span>
            </div>
          </div>

          <div className="text-[10px] font-mono text-[#666666] flex items-center justify-between pt-0.5">
            <span>Recorded: {updatedLabel}</span>
            <span>Source: DEMO DATA</span>
          </div>
        </div>

        {/* 5. Record History */}
        <div className="space-y-2">
          <h4 className="text-xs font-semibold tracking-wider text-[#0F2942] uppercase font-mono">
            Record history
          </h4>
          <div className="space-y-1.5 text-[11px] bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2.5">
            {historyEntries.map((entry, idx) => (
              <div
                key={entry.id || idx}
                className="flex flex-col gap-0.5 pb-1.5 last:pb-0 border-b last:border-b-0 border-[#CBD5E1]"
              >
                <span className="font-semibold text-[#0F2942]">{entry.summary}</span>
                <span className="text-[10px] font-mono text-[#666666]">
                  Principal Investigator · {entry.timestamp}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Persistent Decision & Print Actions */}
      <div className="space-y-2 pt-3 border-t border-[#CBD5E1]">
        {isDoctor ? (
          <div className="flex items-center gap-2">
            {patient.status === "Active" ? (
              <>
                <div className="flex-1 bg-[#F4F9FA] text-[#28A745] border border-[#CBD5E1] py-2 px-2.5 rounded-[2px] text-xs font-semibold text-center flex items-center justify-center gap-1.5 truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Active</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Pending")}
                  className="bg-[#FFFFFF] hover:bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                >
                  Set Pending
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Active")}
                  className="flex-1 bg-[#005670] hover:bg-[#00A8B5] text-white py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                >
                  Mark Active
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Pending")}
                  className="bg-[#FFFFFF] hover:bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                >
                  Set Pending
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="p-2.5 bg-[#F4F9FA] border border-[#CBD5E1] text-[10px] font-mono text-[#666666] text-center rounded-[2px]">
            Principal Investigator role is required to change candidate status.
          </div>
        )}

        <button
          type="button"
          onClick={() => setPrintModalOpen(true)}
          disabled={!patient}
          className="w-full bg-[#F4F9FA] hover:bg-[#FFFFFF] text-[#0F2942] border border-[#CBD5E1] py-2 px-3 rounded-[2px] text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
        >
          <Printer className="w-3.5 h-3.5 text-[#005670]" />
          <span>Print dossier</span>
        </button>
      </div>

      {/* Electronic Status Confirmation Modal */}
      {sigModalOpen && isDoctor && (
        <div className="fixed inset-0 z-50 bg-[#0F2942]/40 p-4 flex items-center justify-center">
          <div className="bg-[#FFFFFF] border border-[#CBD5E1] max-w-md w-full p-5 sm:p-6 rounded-[2px] space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#CBD5E1]">
              <div className="flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-[#005670]" />
                <span className="text-xs font-semibold tracking-wider text-[#0F2942] uppercase font-mono">
                  Confirm status update
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSigModalOpen(false)}
                aria-label="Close status modal"
                className="text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] text-xs space-y-1 font-mono">
              <div>
                Candidate ID: <strong className="text-[#0F2942]">{patient.patientId}</strong> (
                {patient.name || "Candidate"})
              </div>
              <div>
                New status: <span className="text-[#28A745] font-bold">{targetStatus}</span>
              </div>
              <div>
                Role: <span className="text-[#0F2942]">Principal Investigator</span>
              </div>
              <div>
                Meaning: <span className="text-[#0F2942]">Investigator status decision</span>
              </div>
              <div>
                Date &amp; time:{" "}
                <span className="text-[#0F2942]">{new Date().toLocaleString()}</span>
              </div>
            </div>

            <form onSubmit={handleCommitStatus} className="space-y-3.5 text-xs">
              <div>
                <label
                  htmlFor="dossier-status-reason"
                  className="block text-[11px] font-semibold text-[#666666] uppercase tracking-wider mb-1 font-mono"
                >
                  Reason for update (required)
                </label>
                <textarea
                  id="dossier-status-reason"
                  rows={3}
                  value={sigReason}
                  onChange={(e) => setSigReason(e.target.value)}
                  className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2.5 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#CBD5E1]">
                <button
                  type="button"
                  onClick={() => setSigModalOpen(false)}
                  className="px-3 py-2 text-xs text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#005670] hover:bg-[#00A8B5] text-white px-4 py-2 rounded-[2px] text-xs font-semibold transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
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
        <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0F2942]/50 p-4 sm:p-6 flex items-start justify-center pt-20 sm:pt-24 pb-12">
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
            className="bg-[#FFFFFF] border border-[#CBD5E1] max-w-2xl w-full max-h-[82vh] overflow-y-auto p-5 sm:p-8 rounded-[2px] space-y-5 sm:space-y-6"
          >
            <div className="flex items-start justify-between border-b border-[#CBD5E1] pb-3 sm:pb-4 gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] font-mono font-semibold text-[#005670] uppercase tracking-wider bg-[#F4F9FA] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px]">
                    Protocol AURA-2026-ONC
                  </span>
                  <span className="text-[10px] font-mono text-[#666666]">Site: US-MA-001</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold tracking-tight text-[#0F2942] mt-1.5">
                  Candidate Dossier Summary
                </h2>
                <p className="text-xs text-[#666666] mt-0.5">
                  Printed {new Date().toLocaleString()}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="text-[#666666] hover:text-[#0F2942] print:hidden p-1.5 transition-colors rounded-[2px] hover:bg-[#F4F9FA] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#F4F9FA] p-3 sm:p-4 border border-[#CBD5E1] rounded-[2px] text-xs font-mono">
              <div>
                <span className="text-[10px] text-[#666666] uppercase block">Candidate ID</span>
                <strong className="text-[#0F2942] text-xs sm:text-sm">{patient.patientId}</strong>
              </div>
              <div>
                <span className="text-[10px] text-[#666666] uppercase block">Label</span>
                <strong className="text-[#0F2942] text-xs sm:text-sm font-sans">
                  {patient.name || "Candidate"}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-[#666666] uppercase block">Age &amp; Sex</span>
                <span className="text-[#0F2942]">
                  {patient.age} yrs · {patient.gender}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#666666] uppercase block">Cohort / Status</span>
                <span className="text-[#0F2942] font-bold">
                  {patient.cohort || "Cohort B-1"} · {patient.status}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#666666] font-mono">
                Oncology Biomarkers &amp; DEMO DATA Vitals
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs font-mono">
                <div className="p-2.5 border border-[#CBD5E1] rounded-[2px]">
                  <span className="text-[10px] text-[#666666] uppercase block">HER2</span>
                  <span className="text-xs font-bold text-[#0F2942]">
                    {biomarkers.her2Status || "Negative"}
                  </span>
                </div>
                <div className="p-2.5 border border-[#CBD5E1] rounded-[2px]">
                  <span className="text-[10px] text-[#666666] uppercase block">EGFR Mut.</span>
                  <span className="text-xs font-bold text-[#0F2942]">
                    {biomarkers.egfrMutation || "No"}
                  </span>
                </div>
                <div className="p-2.5 border border-[#CBD5E1] rounded-[2px]">
                  <span className="text-[10px] text-[#666666] uppercase block">PD-L1</span>
                  <span className="text-xs font-bold text-[#0F2942]">
                    {biomarkers.pdl1Percent ?? 0}%
                  </span>
                </div>
                <div className="p-2.5 border border-[#CBD5E1] rounded-[2px]">
                  <span className="text-[10px] text-[#666666] uppercase block">ECOG</span>
                  <span className="text-xs font-bold text-[#0F2942]">
                    {biomarkers.ecogStatus ?? 0}
                  </span>
                </div>
                <div className="p-2.5 border border-[#CBD5E1] rounded-[2px]">
                  <span className="text-[10px] text-[#666666] uppercase block">Stage</span>
                  <span className="text-xs font-bold text-[#0F2942]">
                    {biomarkers.cancerStage || "Stage II"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#666666] font-mono">
                Eligibility Checklist
              </h3>
              <div className="space-y-1.5 border border-[#CBD5E1] p-3 rounded-[2px] font-mono text-[10px] sm:text-[11px]">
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

            <div className="pt-3 sm:pt-4 border-t border-[#CBD5E1] grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 text-xs">
              <div>
                <span className="text-[10px] text-[#666666] uppercase block">
                  Role &amp; Meaning
                </span>
                <div className="mt-2 border-b border-[#CBD5E1] pb-1 font-mono text-[11px] text-[#0F2942]">
                  Principal Investigator · Status review
                </div>
              </div>
              <div>
                <span className="text-[10px] text-[#666666] uppercase block">
                  Date &amp; Time
                </span>
                <div className="mt-2 border-b border-[#CBD5E1] pb-1 font-mono text-[11px] text-[#0F2942]">
                  {new Date().toLocaleString()}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-[#CBD5E1] print:hidden">
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="px-3.5 py-2 text-xs text-[#666666] hover:text-[#0F2942] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-[#005670] hover:bg-[#00A8B5] text-white px-4 py-2 rounded-[2px] text-xs font-semibold flex items-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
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
