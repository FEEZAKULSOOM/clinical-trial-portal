"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { auraFetch } from "@/lib/api";
import { ArrowRight, ArrowLeft, CheckCircle2, Lock } from "lucide-react";

export default function ScreenerPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successReceipt, setSuccessReceipt] = useState(null);

  // Live Protocol Availability State
  const [siteFrozen, setSiteFrozen] = useState(false);
  const [cohorts, setCohorts] = useState([
    { id: "cohort-b1", name: "Cohort B-1", fullName: "Cohort B-1: Low Dose 50mg (Solid Tumors)", indication: "Solid Tumors", status: "Recruiting" },
    { id: "cohort-b2", name: "Cohort B-2", fullName: "Cohort B-2: Escalation 100mg (Metastatic Melanoma)", indication: "Advanced Metastatic Melanoma", status: "Recruiting" },
    { id: "cohort-b3", name: "Cohort B-3", fullName: "Cohort B-3: EGFR Targeted 200mg (NSCLC)", indication: "Stage II Non-Small Cell Lung Cancer", status: "Recruiting" },
  ]);

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Female",
    indication: "Solid Tumors",
    cohort: "Cohort B-1",
    ageVerified: true,
    biomarkerVerified: true,
    priorTherapyCompleted: true,
    noBrainMetastases: false,
    hba1c: 72,
    glucose: 48,
    egfr: 65,
  });

  // Hydrate live recruitment states from the server
  useEffect(() => {
    const fetchProtocolStatus = async () => {
      try {
        const configRes = await auraFetch("/config").catch(() => null);

        if (configRes?.data) {
          if (configRes.data.siteFrozen !== undefined) {
            setSiteFrozen(Boolean(configRes.data.siteFrozen));
          }

          if (Array.isArray(configRes.data.cohorts) && configRes.data.cohorts.length > 0) {
            const dbCohorts = configRes.data.cohorts.map((c) => ({
              id: c.id,
              name: c.name.split(":")[0].trim(),
              fullName: c.name,
              indication: c.indication,
              status: c.status,
            }));

            setCohorts(dbCohorts);

            const firstActive = dbCohorts.find((c) => c.status === "Recruiting");
            if (firstActive) {
              setFormData((prev) => ({
                ...prev,
                cohort: firstActive.name,
                indication: firstActive.indication,
              }));
            }
          }
        }
      } catch (err) {
        console.warn("[AURA-SCREENER] Fallback to default cohort configurations:", err.message);
      }
    };

    fetchProtocolStatus();
  }, []);

  const handleNext = (e) => {
    e.preventDefault();
    if (siteFrozen) {
      setErrorMsg("403 Forbidden: Protocol intake is presently frozen by Site Administration under 21 CFR Part 11.");
      return;
    }
    if (!formData.name.trim() || !formData.age) {
      setErrorMsg("Please provide both candidate name and valid age.");
      return;
    }
    setErrorMsg("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (siteFrozen) {
      setErrorMsg("403 Forbidden: Site-wide recruitment freeze is active.");
      return;
    }

    const selectedCohortObj = cohorts.find((c) => c.name === formData.cohort);
    if (selectedCohortObj && selectedCohortObj.status !== "Recruiting") {
      setErrorMsg(`403 Forbidden: ${formData.cohort} is currently locked against enrollment.`);
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const payload = {
      name: formData.name,
      age: Number(formData.age),
      gender: formData.gender,
      cohort: formData.cohort || "Cohort B-1",
      indication: formData.indication || "Solid Tumors",
      vitals: {
        heartRate: 72,
        temp: "98.6°F",
        bp: "120/80",
        status: "Normal",
      },
      inclusionChecklist: {
        ageVerified: Number(formData.age) >= 18 && Number(formData.age) <= 75,
        biomarkerVerified: formData.biomarkerVerified,
        priorTherapyCompleted: formData.priorTherapyCompleted,
        noBrainMetastases: formData.noBrainMetastases,
      },
      biomarkers: {
        hba1c: Number(formData.hba1c) || 70,
        glucose: Number(formData.glucose) || 95,
        egfr: Number(formData.egfr) || 80,
      },
      status: "Screening",
    };

    console.log("[AURA-SCREENER] Initiating pre-qualification payload submission:", payload);

    try {
      const response = await auraFetch("/candidates/screen", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const assignedId = response?.data?.patientId || "ASSIGNED";
      setSuccessReceipt(assignedId);

      setTimeout(() => {
        router.push("/investigator");
      }, 900);
    } catch (err) {
      console.error("[AURA-SCREENER] Intake rejected:", err.message);
      if (err.status === 409) {
        setErrorMsg(`409 Conflict: ${err.message || "Cohort enrollment quota reached."}`);
      } else if (err.status === 403) {
        setErrorMsg(`403 Forbidden: ${err.message || "Intake locked by protocol rules."}`);
      } else {
        setErrorMsg(err.message || "Failed to submit candidate intake.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans">
      <Header />

      <main className="flex-1 p-3 sm:p-6 md:p-8 flex items-center justify-center">
        <div className="w-full max-w-xl bg-white border border-[#E8E0D4] rounded-[2px] p-4 sm:p-6 md:p-8 shadow-sm">
          {/* Header */}
          <div className="border-b border-[#E8E0D4] pb-4 mb-5 sm:mb-6">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-[10px] font-mono text-[#D96538] font-bold uppercase tracking-wider">
                Protocol Eligibility Gateway • Step {step} of 2
              </span>
              <span className="text-[10px] sm:text-xs text-[#9E9484] font-mono">21 CFR PART 11</span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-[#1C1917] uppercase tracking-tight mt-1">
              Candidate Pre-Qualification Intake
            </h1>
          </div>

          {/* Success Receipt Banner */}
          {successReceipt && (
            <div className="mb-5 p-3.5 bg-[#477955]/10 border border-[#477955]/30 text-[#477955] text-xs rounded-[2px] flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-[#477955]" />
              <div>
                <strong className="block">Subject Registered: {successReceipt}</strong>
                <span className="text-[10px] text-[#477955]/90 font-mono">
                  SHA-256 mutation entry signed. Loading Investigator workstation...
                </span>
              </div>
            </div>
          )}

          {/* Site-Wide Freeze Warning Banner */}
          {siteFrozen && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px] flex items-center gap-2.5">
              <Lock className="w-4 h-4 flex-shrink-0 text-red-600 animate-pulse" />
              <span>
                <strong>Regulatory Recruitment Freeze Active:</strong> The Site Administrator has locked candidate ingestion. No new dossiers can be committed until re-opened.
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="mb-5 p-3 bg-[#D96538]/10 border border-[#D96538]/30 text-[#D96538] text-xs rounded-[2px]">
              {errorMsg}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleNext} className="space-y-4">
              <div>
                <label className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1">
                  Candidate Full Name
                </label>
                <input
                  type="text"
                  required
                  disabled={siteFrozen}
                  placeholder="e.g., Jonathan Mercer"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    required
                    disabled={siteFrozen}
                    placeholder="52"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1">
                    Biological Sex
                  </label>
                  <select
                    disabled={siteFrozen}
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1">
                  Target Oncological Indication
                </label>
                <select
                  disabled={siteFrozen}
                  value={formData.indication}
                  onChange={(e) => setFormData({ ...formData, indication: e.target.value })}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                >
                  <option value="Stage II Non-Small Cell Lung Cancer">Stage II Non-Small Cell Lung Cancer</option>
                  <option value="HER2+ Invasive Ductal Carcinoma">HER2+ Invasive Ductal Carcinoma</option>
                  <option value="Advanced Metastatic Melanoma">Advanced Metastatic Melanoma</option>
                  <option value="Solid Tumors">Solid Tumors</option>
                </select>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={siteFrozen}
                  className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Proceed to Biomarker & Criteria Gates</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              <div>
                <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1">
                  Target Clinical Cohort & Indication
                </label>
                <select
                  disabled={siteFrozen}
                  value={formData.cohort}
                  onChange={(e) => {
                    const selectedCohort = e.target.value;
                    const match = cohorts.find((c) => c.name === selectedCohort);
                    setFormData({
                      ...formData,
                      cohort: selectedCohort,
                      indication: match ? match.indication : formData.indication,
                    });
                  }}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                >
                  {cohorts.map((c) => {
                    const isLocked = c.status !== "Recruiting";
                    return (
                      <option key={c.id} value={c.name} disabled={isLocked}>
                        {c.fullName} {isLocked ? "— [LOCKED / INTAKE FROZEN]" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="space-y-2 sm:space-y-2.5">
                <label className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block">
                  Protocol Criteria Evaluation
                </label>

                <label className="flex items-start sm:items-center gap-3 p-2.5 sm:p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.biomarkerVerified}
                    onChange={(e) => setFormData({ ...formData, biomarkerVerified: e.target.checked })}
                    className="accent-[#D96538] w-4 h-4 rounded-[2px] mt-0.5 sm:mt-0 flex-shrink-0"
                  />
                  <span>Verified Biomarker Target (EGFR / HER2 somatic expression)</span>
                </label>

                <label className="flex items-start sm:items-center gap-3 p-2.5 sm:p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.priorTherapyCompleted}
                    onChange={(e) => setFormData({ ...formData, priorTherapyCompleted: e.target.checked })}
                    className="accent-[#D96538] w-4 h-4 rounded-[2px] mt-0.5 sm:mt-0 flex-shrink-0"
                  />
                  <span>Completed required baseline systemic standard-of-care therapy</span>
                </label>

                <label className="flex items-start sm:items-center gap-3 p-2.5 sm:p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.noBrainMetastases}
                    onChange={(e) => setFormData({ ...formData, noBrainMetastases: e.target.checked })}
                    className="accent-[#D96538] w-4 h-4 rounded-[2px] mt-0.5 sm:mt-0 flex-shrink-0"
                  />
                  <span>No active central nervous system or cerebral metastases</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
                <div>
                  <label className="text-[10px] font-semibold text-[#9E9484] uppercase block mb-1">HbA1c Target</label>
                  <input
                    type="number"
                    value={formData.hba1c}
                    onChange={(e) => setFormData({ ...formData, hba1c: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-[#9E9484] uppercase block mb-1">Glucose mg/dL</label>
                  <input
                    type="number"
                    value={formData.glucose}
                    onChange={(e) => setFormData({ ...formData, glucose: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-[#9E9484] uppercase block mb-1">EGFR Score</label>
                  <input
                    type="number"
                    value={formData.egfr}
                    onChange={(e) => setFormData({ ...formData, egfr: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-1/3 bg-[#FAF7F2] hover:bg-[#E8E0D4] text-[#1C1917] text-xs font-semibold py-2.5 rounded-[2px] border border-[#E8E0D4] transition-colors flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting || siteFrozen}
                  className="w-full sm:w-2/3 bg-[#D96538] hover:bg-[#C2562D] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{submitting ? "Ingesting Dossier..." : "Ingest Dossier into Registry"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}