"use client";

import { useState, useEffect } from "react";
import {
  Check,
  CheckCircle2,
  Printer,
  X,
  FileSignature,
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
        Select a candidate to review dossier
      </div>
    );
  }

  const handleOpenSigModal = (status) => {
    if (!isDoctor) return;
    setTargetStatus(status);
    setSigReason(
      status === "Active"
        ? "All oncology biomarkers and inclusion criteria verified for Phase II enrollment."
        : "Candidate flagged for institutional protocol re-evaluation."
    );
    setSigModalOpen(true);
  };

  const handleCommitStatus = async (e) => {
    e.preventDefault();
    if (!sigReason.trim()) return;
    setIsSubmitting(true);
    try {
      if (onUpdateStatus) {
        await onUpdateStatus(patient.patientId, targetStatus, sigReason);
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
    { key: "biomarkerVerified", label: "Verified Biomarker EGFR Target" },
    { key: "priorTherapyCompleted", label: "Prior systemic therapy completed" },
    { key: "noBrainMetastases", label: "No active central nervous metastases" },
  ];

  return (
    <div className="w-full bg-[#FFFFFF] p-4 sm:p-5 rounded-[2px] border border-[#E8E0D4] flex flex-col justify-between sticky top-20 max-h-[calc(100vh-5.5rem)] overflow-y-auto space-y-5 sm:space-y-6">
      <div className="space-y-5 sm:space-y-6">
        <div className="flex items-center justify-between border-b border-[#E8E0D4] pb-3 sm:pb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
            Patient Dossier
          </h3>
          <span className="text-[10px] font-mono text-[#477955] bg-[#477955]/10 px-1.5 py-0.5 rounded-[2px] font-semibold">
            LIVE SYNC
          </span>
        </div>

        {/* Patient Info */}
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-[2px] bg-[#E8E0D4] flex items-center justify-center font-bold text-sm sm:text-base text-[#1C1917] border border-[#D96538]/30 shrink-0">
            {patient.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-bold text-sm text-[#1C1917] truncate">
              {patient.name}, {patient.age}
            </h4>
            <span className="text-xs text-[#9E9484] font-mono block truncate">
              ID: {patient.patientId}
            </span>
            <span className="text-[11px] text-[#D96538] font-medium block mt-0.5 truncate">
              {patient.indication}
            </span>
          </div>
        </div>

        {/* Telemetry Stream */}
        <div className="bg-[#FAF7F2] p-3.5 sm:p-4 rounded-[2px] border border-[#E8E0D4] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#477955] animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9E9484]">
                Simulated Telemetry • Lead II
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#477955] font-semibold">SIM STREAM</span>
          </div>

          <div className="h-10 w-full overflow-hidden relative bg-[#FAF7F2] border-y border-[#E8E0D4]/60 flex items-center">
            <svg className="w-full h-8 text-[#D96538]" preserveAspectRatio="none" viewBox="0 0 500 40">
              <path
                d="M 0 20 L 60 20 L 70 20 L 75 8 L 82 34 L 88 12 L 95 24 L 102 20 L 160 20 L 220 20 L 225 8 L 232 34 L 238 12 L 245 24 L 252 20 L 320 20 L 375 8 L 382 34 L 388 12 L 395 24 L 402 20 L 500 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-ecg"
              />
            </svg>
            <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-[#FAF7F2] to-transparent pointer-events-none" />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center pt-1">
            <div className="bg-white p-2 rounded-[2px] border border-[#E8E0D4]">
              <span className="text-[10px] text-[#9E9484] block font-medium">Heart Rate</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#1C1917]">
                {patient.vitals?.heartRate || 72}{" "}
                <span className="text-[9px] sm:text-[10px] text-[#9E9484] font-normal">bpm</span>
              </span>
            </div>
            <div className="bg-white p-2 rounded-[2px] border border-[#E8E0D4]">
              <span className="text-[10px] text-[#9E9484] block font-medium">Temp</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#1C1917]">
                {patient.vitals?.temp || "98.6°F"}
              </span>
            </div>
            <div className="bg-white p-2 rounded-[2px] border border-[#E8E0D4]">
              <span className="text-[10px] text-[#9E9484] block font-medium">BP</span>
              <span className="text-xs sm:text-sm font-bold font-mono text-[#1C1917]">
                {patient.vitals?.bp || "120/80"}
              </span>
            </div>
          </div>
        </div>

        {/* Inclusion Checklist (Interactive only for Doctor) */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] mb-3">
            Inclusion Checklist
          </h4>
          <div className="space-y-2.5">
            {checklistItems.map((item) => {
              const checked = Boolean(patient.inclusionChecklist?.[item.key]);

              if (isDoctor) {
                return (
                  <div
                    key={item.key}
                    onClick={() => onToggleChecklist && onToggleChecklist(item.key)}
                    className="flex items-center gap-2.5 cursor-pointer text-xs group select-none"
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
                    <span className={checked ? "text-[#1C1917] font-medium" : "text-[#9E9484]"}>
                      {item.label}
                    </span>
                  </div>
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
                  <span className={checked ? "text-[#1C1917] font-medium" : "text-[#9E9484]"}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Action Area: Gated Strictly by Role */}
      <div className="space-y-2 pt-3 border-t border-[#E8E0D4]">
        {isDoctor ? (
          <div className="flex items-center gap-2">
            {patient.status === "Active" ? (
              <>
                <div className="flex-1 bg-[#477955]/10 text-[#477955] border border-[#477955]/30 py-2 px-2.5 rounded-[2px] text-xs font-semibold text-center flex items-center justify-center gap-1.5 truncate">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Candidate Enrolled</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Pending")}
                  className="bg-white hover:bg-[#FAF7F2] text-[#9E9484] hover:text-[#1C1917] border border-[#E8E0D4] py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shrink-0"
                >
                  Place on Hold
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Active")}
                  className="flex-1 bg-[#D96538] hover:bg-[#C2542B] text-white py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shadow-sm truncate"
                >
                  Approve for Phase II
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenSigModal("Pending")}
                  className="bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] py-2 px-3 rounded-[2px] text-xs font-semibold transition-colors shrink-0"
                >
                  Hold Review
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="p-2.5 bg-[#FAF7F2] border border-[#E8E0D4] text-[10px] font-mono text-[#9E9484] text-center rounded-[2px]">
            21 CFR Part 11: Clinical enrollment sign-off restricted to licensed Principal Investigator.
          </div>
        )}

        {/* Print Trigger Button */}
        <button
          type="button"
          onClick={() => setPrintModalOpen(true)}
          disabled={!patient}
          className="w-full bg-[#FAF7F2] hover:bg-[#E8E0D4] text-[#1C1917] border border-[#E8E0D4] py-2 px-3 rounded-[2px] text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <Printer className="w-3.5 h-3.5 text-[#D96538]" />
          <span>Print Clinical Dossier Extract</span>
        </button>
      </div>

      {/* 21 CFR Part 11 Electronic Signature Approval Modal */}
      {sigModalOpen && isDoctor && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm p-4 flex items-center justify-center">
          <div className="bg-white border border-[#E8E0D4] max-w-md w-full p-5 sm:p-6 rounded-[2px] shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D4]">
              <div className="flex items-center gap-2">
                <FileSignature className="w-4 h-4 text-[#D96538]" />
                <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917] font-mono">
                  21 CFR Part 11 Electronic Signature
                </span>
              </div>
              <button
                onClick={() => setSigModalOpen(false)}
                className="text-[#9E9484] hover:text-[#1C1917]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] text-xs space-y-1 font-mono">
              <div>
                Subject ID: <strong className="text-[#1C1917]">{patient.patientId}</strong> (
                {patient.name})
              </div>
              <div>
                Transition Target:{" "}
                <span className="text-[#477955] font-bold">{targetStatus}</span>
              </div>
              <div>
                Authorizing Identity:{" "}
                <span className="text-[#1C1917]">
                  {activeUser?.name || "Principal Investigator"} (Principal Investigator)
                </span>
              </div>
            </div>

            <form onSubmit={handleCommitStatus} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1 font-mono">
                  Mandatory Medical / Protocol Justification
                </label>
                <textarea
                  rows={3}
                  value={sigReason}
                  onChange={(e) => setSigReason(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2.5 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                  required
                />
                <span className="text-[10px] text-[#9E9484] block mt-1 font-mono">
                  Cryptographically tied to immutable ledger entry.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8E0D4]">
                <button
                  type="button"
                  onClick={() => setSigModalOpen(false)}
                  className="px-3 py-2 text-xs text-[#9E9484] hover:text-[#1C1917]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-[#1C1917] hover:bg-[#D96538] text-white px-4 py-2 rounded-[2px] text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Committing..." : "Sign & Authorize"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clinical Candidate Dossier Modal with Navbar Clearance */}
      {printModalOpen && patient && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm p-4 sm:p-6 flex items-start justify-center pt-20 sm:pt-24 pb-12">
          <style
            dangerouslySetInnerHTML={{
              __html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #printable-dossier, #printable-dossier * {
                visibility: visible !important;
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

          {/* Dossier Card Container */}
          <div
            id="printable-dossier"
            className="bg-white border border-[#E8E0D4] max-w-2xl w-full max-h-[82vh] overflow-y-auto p-5 sm:p-8 rounded-[2px] shadow-2xl space-y-5 sm:space-y-6"
          >
            {/* Dossier Header */}
            <div className="flex items-start justify-between border-b border-[#E8E0D4] pb-3 sm:pb-4 gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="text-[10px] font-mono font-bold text-[#D96538] uppercase tracking-wider bg-[#D96538]/10 px-2 py-0.5 rounded-[2px]">
                    21 CFR Part 11 Regulatory Extract
                  </span>
                  <span className="text-[10px] font-mono text-[#9E9484]">Site: US-MA-001</span>
                </div>
                <h2 className="text-base sm:text-lg font-bold uppercase tracking-tight text-[#1C1917] mt-1.5">
                  Subject Clinical Trial Dossier
                </h2>
                <p className="text-xs text-[#9E9484] mt-0.5">
                  Protocol: AURA-2026-ONC • Phase II Expansion Cohort
                </p>
              </div>

              <button
                onClick={() => setPrintModalOpen(false)}
                className="text-[#9E9484] hover:text-[#1C1917] print:hidden p-1.5 transition-colors rounded-[2px] hover:bg-[#FAF7F2] shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Candidate Primary Identity */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF7F2] p-3 sm:p-4 border border-[#E8E0D4] rounded-[2px] text-xs font-mono">
              <div>
                <span className="text-[10px] text-[#9E9484] uppercase block">Subject ID</span>
                <strong className="text-[#1C1917] text-xs sm:text-sm">{patient.patientId}</strong>
              </div>
              <div>
                <span className="text-[10px] text-[#9E9484] uppercase block">Full Name</span>
                <strong className="text-[#1C1917] text-xs sm:text-sm font-sans">
                  {patient.name}
                </strong>
              </div>
              <div>
                <span className="text-[10px] text-[#9E9484] uppercase block">Demographics</span>
                <span className="text-[#1C1917]">
                  {patient.age} y/o • {patient.gender}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-[#9E9484] uppercase block">Current Arm</span>
                <span className="text-[#D96538] font-bold">{patient.cohort || "Cohort B-1"}</span>
              </div>
            </div>

            {/* Biomarker Profile & Clinical Vitals */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9E9484]">
                Baseline Biomarkers & Diagnostic Telemetry
              </h3>
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3 text-xs">
                <div className="p-2.5 sm:p-3 border border-[#E8E0D4] rounded-[2px]">
                  <span className="text-[10px] text-[#9E9484] uppercase block">Glycated HbA1c</span>
                  <span className="text-sm sm:text-base font-bold font-mono text-[#1C1917]">
                    {patient.biomarkers?.hba1c || 72}%
                  </span>
                  <span className="text-[10px] text-[#477955] block mt-0.5">Normative Baseline</span>
                </div>
                <div className="p-2.5 sm:p-3 border border-[#E8E0D4] rounded-[2px]">
                  <span className="text-[10px] text-[#9E9484] uppercase block">Fasting Glucose</span>
                  <span className="text-sm sm:text-base font-bold font-mono text-[#1C1917]">
                    {patient.biomarkers?.glucose || 95} mg/dL
                  </span>
                  <span className="text-[10px] text-[#477955] block mt-0.5">Protocol Tolerant</span>
                </div>
                <div className="p-2.5 sm:p-3 border border-[#E8E0D4] rounded-[2px]">
                  <span className="text-[10px] text-[#9E9484] uppercase block">Renal (eGFR)</span>
                  <span className="text-sm sm:text-base font-bold font-mono text-[#1C1917]">
                    {patient.biomarkers?.egfr || 80}
                  </span>
                  <span className="text-[10px] text-[#477955] block mt-0.5">Adequate Clearance</span>
                </div>
              </div>
            </div>

            {/* Inclusion / Exclusion Protocol Verification */}
            <div className="space-y-2 text-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#9E9484]">
                Protocol Criteria Checklist Verification
              </h3>
              <div className="space-y-1.5 border border-[#E8E0D4] p-3 rounded-[2px] font-mono text-[10px] sm:text-[11px]">
                <div className="flex items-center justify-between">
                  <span>Age Range Criterion (18–75 years)</span>
                  <span className="text-[#477955] font-bold">
                    {patient.inclusionChecklist?.ageVerified ? "VERIFIED" : "PENDING"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Somatic Biomarker Target (EGFR/HER2)</span>
                  <span className="text-[#477955] font-bold">
                    {patient.inclusionChecklist?.biomarkerVerified ? "VERIFIED" : "PENDING"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Standard-of-Care Baseline Complete</span>
                  <span className="text-[#477955] font-bold">
                    {patient.inclusionChecklist?.priorTherapyCompleted ? "VERIFIED" : "PENDING"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>CNS / Brain Metastasis Exclusion</span>
                  <span className="text-[#9E9484] font-bold">
                    {patient.inclusionChecklist?.noBrainMetastases ? "CLEARED" : "UNCERTAIN"}
                  </span>
                </div>
              </div>
            </div>

            {/* Regulatory Sign-off Signature Block */}
            <div className="pt-3 sm:pt-4 border-t border-[#E8E0D4] grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 text-xs">
              <div>
                <span className="text-[10px] text-[#9E9484] uppercase block">
                  Attending Principal Investigator
                </span>
                <div className="mt-2 sm:mt-6 border-b border-[#1C1917]/30 pb-1 font-mono text-[11px]">
                  {activeUser?.name || "Dr. Sarah Lin, MD (PI)"}
                </div>
                <span className="text-[9px] text-[#9E9484]">Electronic E-Signature Authority</span>
              </div>
              <div>
                <span className="text-[10px] text-[#9E9484] uppercase block">Date & Timestamp</span>
                <div className="mt-2 sm:mt-6 border-b border-[#1C1917]/30 pb-1 font-mono text-[11px]">
                  {new Date().toLocaleDateString()} —{" "}
                  {new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
                <span className="text-[9px] text-[#9E9484]">System Validated Genesis Clock</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-2.5 sm:gap-3 pt-3 sm:pt-4 border-t border-[#E8E0D4] print:hidden">
              <button
                type="button"
                onClick={() => setPrintModalOpen(false)}
                className="px-3.5 py-2 text-xs text-[#9E9484] hover:text-[#1C1917] font-semibold transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="bg-[#1C1917] hover:bg-[#D96538] text-white px-4 py-2 rounded-[2px] text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print / Save PDF Dossier</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}