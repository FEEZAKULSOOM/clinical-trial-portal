"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import { auraFetch } from "@/lib/api";
import {
  ArrowRight,
  ArrowLeft,
  Lock,
  AlertCircle,
  ClipboardCheck,
  RotateCcw,
} from "lucide-react";

const TOTAL_STEPS = 3;

const fadeInUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function ScreenerPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [outcomeResult, setOutcomeResult] = useState(null);

  const [siteFrozen, setSiteFrozen] = useState(false);
  const [cohorts, setCohorts] = useState([
    {
      id: "cohort-b1",
      name: "Cohort B-1: Solid Tumors (50mg)",
      fullName: "Cohort B-1: Solid Tumors (50mg)",
      indication: "Solid Tumors",
      status: "Recruiting",
    },
    {
      id: "cohort-b2",
      name: "Cohort B-2: Metastatic Melanoma (100mg)",
      fullName: "Cohort B-2: Metastatic Melanoma (100mg)",
      indication: "Advanced Metastatic Melanoma",
      status: "Recruiting",
    },
    {
      id: "cohort-b3",
      name: "Cohort B-3: EGFR Targeted (200mg)",
      fullName: "Cohort B-3: EGFR Targeted (200mg)",
      indication: "Stage II Non-Small Cell Lung Cancer (EGFR+)",
      status: "Recruiting",
    },
  ]);

  const [formData, setFormData] = useState({
    name: "Candidate",
    age: "",
    gender: "Female",
    indication: "Solid Tumors",
    cohort: "Cohort B-1: Solid Tumors (50mg)",
    ageVerified: true,
    biomarkerVerified: true,
    priorTherapyCompleted: true,
    noBrainMetastases: false,
    her2Status: "Positive",
    egfrMutation: "No",
    pdl1Percent: 35,
    ecogStatus: 1,
    cancerStage: "Stage II",
  });

  useEffect(() => {
    if (outcomeResult) {
      document.title = "Screening result · AURA Clinical Intelligence";
    } else {
      document.title = "Screening · AURA Clinical Intelligence";
    }
  }, [step, outcomeResult]);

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
              name: c.name,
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

  const clearFieldError = (key) => {
    setFieldErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const goToStep = (nextStep) => {
    setErrorMsg("");
    setFieldErrors({});
    setStep(nextStep);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const isCohortCompatible = (cohortName, indication, egfrMutation) => {
    const diag = (indication || "").toLowerCase();
    if (cohortName.startsWith("Cohort B-1")) {
      return (
        diag.includes("solid") ||
        diag.includes("breast") ||
        diag.includes("ductal") ||
        diag.includes("carcinoma")
      );
    }
    if (cohortName.startsWith("Cohort B-2")) {
      return diag.includes("melanoma");
    }
    if (cohortName.startsWith("Cohort B-3")) {
      return (
        (diag.includes("non-small cell lung") || diag.includes("nsclc")) &&
        egfrMutation === "Yes"
      );
    }
    return true;
  };

  const validateStep1 = () => {
    const nextErrors = {};
    if (siteFrozen) {
      nextErrors.site = "Intake is currently paused for this site.";
    }
    if (!formData.name.trim()) {
      nextErrors.name = "Enter a candidate label (for example, Candidate #005).";
    }
    const numericAge = Number(formData.age);
    if (!formData.age || Number.isNaN(numericAge) || numericAge < 18 || numericAge > 90) {
      nextErrors.age = "Enter an age between 18 and 90 years.";
    }
    return nextErrors;
  };

  const validateStep2 = () => {
    const nextErrors = {};
    if (siteFrozen) {
      nextErrors.site = "Intake is currently paused for this site.";
    }
    const selectedCohortObj = cohorts.find((c) => c.name === formData.cohort);
    if (selectedCohortObj && selectedCohortObj.status !== "Recruiting") {
      nextErrors.cohort = `${formData.cohort} is currently closed to new entries.`;
    }
    if (!isCohortCompatible(formData.cohort, formData.indication, formData.egfrMutation)) {
      nextErrors.cohort =
        "Selected diagnosis or EGFR mutation status does not match the target cohort rules.";
    }
    const pdl1 = Number(formData.pdl1Percent);
    if (formData.pdl1Percent === "" || Number.isNaN(pdl1) || pdl1 < 0 || pdl1 > 100) {
      nextErrors.pdl1Percent = "PD-L1 must be between 0% and 100%.";
    }
    const ecog = Number(formData.ecogStatus);
    if (formData.ecogStatus === "" || Number.isNaN(ecog) || ecog < 0 || ecog > 4) {
      nextErrors.ecogStatus = "ECOG performance status must be between 0 and 4.";
    }
    return nextErrors;
  };

  const handleStep1Continue = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const nextErrors = validateStep1();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    goToStep(2);
  };

  const handleStep2Continue = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const nextErrors = validateStep2();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }
    goToStep(3);
  };

  const evaluateScreeningOutcome = (recordId, payload) => {
    const ageOk = Number(payload.age) >= 18 && Number(payload.age) <= 90;
    const ecogOk = Number(payload.biomarkers?.ecogStatus) <= 2;
    const allCriteriaMet =
      ageOk &&
      ecogOk &&
      Boolean(payload.inclusionChecklist?.biomarkerVerified) &&
      Boolean(payload.inclusionChecklist?.priorTherapyCompleted) &&
      Boolean(payload.inclusionChecklist?.noBrainMetastases);

    if (!ageOk) {
      return {
        type: "NOT_ELIGIBLE",
        label: "Not eligible",
        recordId,
        reason: `Candidate age (${payload.age} years) is outside the 18–90 year screening range.`,
        nextStep: "Do not advance to enrollment. Record screening outcome for study review.",
      };
    }

    if (allCriteriaMet) {
      return {
        type: "PRELIMINARY_MATCH",
        label: "Preliminary match",
        recordId,
        reason: `Oncology biomarkers and eligibility criteria are recorded for ${payload.cohort} (${payload.indication}).`,
        nextStep: "Saved to the screening queue for Principal Investigator dossier review.",
      };
    }

    return {
      type: "NEEDS_REVIEW",
      label: "Needs review",
      recordId,
      reason: "Entry saved for Principal Investigator review before status changes.",
      nextStep: "Investigator Hub will review the dossier and record a status decision with a reason.",
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const step1Errs = validateStep1();
    const step2Errs = validateStep2();
    const combinedErrs = { ...step1Errs, ...step2Errs };
    setFieldErrors(combinedErrs);
    if (Object.keys(combinedErrs).length > 0) {
      setErrorMsg("Fix the highlighted fields before submitting.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    const payload = {
      name: formData.name.trim() || "Candidate",
      owner: "Principal Investigator",
      age: Number(formData.age),
      gender: formData.gender,
      cohort: formData.cohort || "Cohort B-1: Solid Tumors (50mg)",
      indication: formData.indication || "Solid Tumors",
      vitals: {
        heartRate: 72,
        temp: "98.6°F",
        bp: "120/80",
        status: "DEMO DATA - Normal",
      },
      inclusionChecklist: {
        ageVerified: Number(formData.age) >= 18 && Number(formData.age) <= 90,
        biomarkerVerified: Boolean(formData.biomarkerVerified),
        priorTherapyCompleted: Boolean(formData.priorTherapyCompleted),
        noBrainMetastases: Boolean(formData.noBrainMetastases),
      },
      biomarkers: {
        her2Status: formData.her2Status,
        egfrMutation: formData.egfrMutation,
        pdl1Percent: Number(formData.pdl1Percent),
        ecogStatus: Number(formData.ecogStatus),
        cancerStage: formData.cancerStage,
      },
      status: "Screening",
    };

    try {
      const response = await auraFetch("/candidates/screen", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const assignedId = response?.data?.patientId || "ASSIGNED";
      setOutcomeResult(evaluateScreeningOutcome(assignedId, payload));
    } catch (err) {
      if (err.status === 409 || err.status === 403) {
        const closedMsg =
          err.message || "This cohort or site intake is currently closed or at capacity.";
        setErrorMsg(closedMsg);
        setOutcomeResult({
          type: "COHORT_CLOSED",
          label: "Cohort closed",
          recordId: null,
          reason: closedMsg,
          nextStep: "Choose another open cohort if available, or return to the overview.",
        });
      } else {
        setErrorMsg(
          err.message || "Could not save screening entry. Your answers have been kept."
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const resetForNewCandidate = () => {
    setOutcomeResult(null);
    setErrorMsg("");
    setFieldErrors({});
    setStep(1);
    setFormData((prev) => ({
      ...prev,
      name: "Candidate",
      age: "",
    }));
  };

  const errorList = Object.values(fieldErrors).filter(
    (msg) => typeof msg === "string" && msg.trim().length > 0
  );

  const outcomeStyles = {
    PRELIMINARY_MATCH: {
      badge: "bg-[#FFFFFF] text-[#005670] border-[#CBD5E1]",
      box: "bg-[#F4F9FA] border-[#CBD5E1]",
    },
    NEEDS_REVIEW: {
      badge: "bg-[#FFFFFF] text-[#0F2942] border-[#CBD5E1]",
      box: "bg-[#F4F9FA] border-[#CBD5E1]",
    },
    NOT_ELIGIBLE: {
      badge: "bg-[#FFFFFF] text-[#D97706] border-[#CBD5E1]",
      box: "bg-[#F4F9FA] border-[#CBD5E1]",
    },
    COHORT_CLOSED: {
      badge: "bg-[#FFFFFF] text-[#C92A2A] border-[#CBD5E1]",
      box: "bg-[#F4F9FA] border-[#CBD5E1]",
    },
  };

  return (
    <div className="min-h-screen -mt-5 bg-[#F4F9FA] text-[#0F2942] flex flex-col font-sans overflow-x-hidden">
      <Header />

      <main className="flex-1 pt-20 pb-8 px-3 sm:px-6 md:px-8 flex items-center justify-center">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="w-full max-w-xl bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] p-4 sm:p-6 md:p-8"
        >
          <div className="border-b border-[#CBD5E1] pb-4 mb-5 sm:mb-6">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-[11px] font-mono text-[#005670] font-semibold">
                {outcomeResult
                  ? "Screening · Result"
                  : `Screening · Step ${step} of ${TOTAL_STEPS}`}
              </span>
              <span className="text-[10px] sm:text-xs text-[#666666] font-mono">
                AURA-2026-ONC
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-[#0F2942] tracking-tight mt-1">
              {outcomeResult
                ? "Screening result"
                : step === 1
                ? "Candidate pre-screening · Details"
                : step === 2
                ? "Candidate pre-screening · Oncology biomarkers & criteria"
                : "Candidate pre-screening · Review before submit"}
            </h1>
            <p className="text-xs text-[#666666] mt-1">
              Preliminary screening for Protocol AURA-2026-ONC. Use generic candidate labels only.
            </p>
          </div>

          {siteFrozen && (
            <div className="mb-5 p-3.5 bg-[#F4F9FA] border border-[#D97706] text-[#D97706] text-xs rounded-[2px] flex items-center gap-2.5">
              <Lock className="w-4 h-4 flex-shrink-0 text-[#D97706]" />
              <span>
                <strong>Intake paused:</strong> New candidate entries are temporarily paused for this
                site.
              </span>
            </div>
          )}

          {(errorList.length > 0 || errorMsg) && !outcomeResult && (
            <div
              role="alert"
              className="mb-5 p-3 bg-[#F4F9FA] border border-[#C92A2A] text-[#C92A2A] text-xs rounded-[2px] space-y-1.5"
            >
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg || "Check the following before continuing:"}</span>
              </div>
              {errorList.length > 0 && (
                <ul className="list-disc pl-5 space-y-0.5 text-[11px] text-[#0F2942]">
                  {errorList.map((msg, idx) => (
                    <li key={idx}>{msg}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <motion.div
            key={outcomeResult ? "result" : step}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {outcomeResult ? (
              <div className="space-y-5">
                <div
                  className={`p-4 border rounded-[2px] space-y-2.5 ${
                    outcomeStyles[outcomeResult.type]?.box || "bg-[#F4F9FA] border-[#CBD5E1]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded-[2px] border ${
                        outcomeStyles[outcomeResult.type]?.badge || ""
                      }`}
                    >
                      {outcomeResult.label}
                    </span>
                    {outcomeResult.recordId && (
                      <span className="text-xs font-mono font-bold text-[#0F2942]">
                        Record: {outcomeResult.recordId}
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-[#0F2942] leading-relaxed">
                    <strong className="block text-[11px] uppercase tracking-wider text-[#666666] font-mono mb-0.5">
                      Reason
                    </strong>
                    <span>{outcomeResult.reason}</span>
                  </div>

                  <div className="text-xs text-[#0F2942] leading-relaxed pt-1 border-t border-[#CBD5E1]">
                    <strong className="block text-[11px] uppercase tracking-wider text-[#666666] font-mono mb-0.5">
                      Next step
                    </strong>
                    <span>{outcomeResult.nextStep}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-1">
                  <button
                    type="button"
                    onClick={resetForNewCandidate}
                    className="w-full sm:w-1/2 bg-[#F4F9FA] hover:bg-[#FFFFFF] text-[#0F2942] text-xs font-semibold py-2.5 px-4 rounded-[2px] border border-[#CBD5E1] transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Screen another candidate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => router.push("/investigator")}
                    className="w-full sm:w-1/2 bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2.5 px-4 rounded-[2px] transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <span>Go to Investigator Hub</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : step === 1 ? (
              <form onSubmit={handleStep1Continue} noValidate className="space-y-4">
                <div>
                  <label
                    htmlFor="screener-name"
                    className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block mb-1"
                  >
                    Candidate label (required, no personal names)
                  </label>
                  <input
                    id="screener-name"
                    type="text"
                    disabled={siteFrozen}
                    placeholder="Candidate #005"
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      clearFieldError("name");
                    }}
                    className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3.5 py-2 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670] disabled:opacity-50"
                  />
                  {fieldErrors.name && (
                    <span className="text-[11px] text-[#C92A2A] block mt-1">{fieldErrors.name}</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label
                      htmlFor="screener-age"
                      className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block mb-1"
                    >
                      Age in years (required, 18–90)
                    </label>
                    <input
                      id="screener-age"
                      type="number"
                      min={18}
                      max={90}
                      disabled={siteFrozen}
                      placeholder="Years (18–90)"
                      value={formData.age}
                      onChange={(e) => {
                        setFormData({ ...formData, age: e.target.value });
                        clearFieldError("age");
                      }}
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3.5 py-2 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670] disabled:opacity-50"
                    />
                    {fieldErrors.age && (
                      <span className="text-[11px] text-[#C92A2A] block mt-1">{fieldErrors.age}</span>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="screener-sex"
                      className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block mb-1"
                    >
                      Biological sex (required)
                    </label>
                    <select
                      id="screener-sex"
                      disabled={siteFrozen}
                      value={formData.gender}
                      onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3.5 py-2 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670] disabled:opacity-50"
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="screener-indication"
                    className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block mb-1"
                  >
                    Target diagnosis (required)
                  </label>
                  <select
                    id="screener-indication"
                    disabled={siteFrozen}
                    value={formData.indication}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        indication: e.target.value,
                      }));
                      clearFieldError("indication");
                    }}
                    className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3.5 py-2 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670] disabled:opacity-50"
                  >
                    <option value="Solid Tumors">Solid Tumors (HER2+ Breast / Solid)</option>
                    <option value="Advanced Metastatic Melanoma">Advanced Metastatic Melanoma</option>
                    <option value="Stage II Non-Small Cell Lung Cancer (EGFR+)">
                      Stage II Non-Small Cell Lung Cancer (EGFR+)
                    </option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={siteFrozen}
                    className="w-full bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <span>Continue to biomarkers &amp; criteria</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            ) : step === 2 ? (
              <form onSubmit={handleStep2Continue} noValidate className="space-y-4 sm:space-y-5">
                <div>
                  <label
                    htmlFor="screener-cohort"
                    className="block text-[11px] font-semibold text-[#666666] uppercase tracking-wider mb-1"
                  >
                    Target cohort (required)
                  </label>
                  <select
                    id="screener-cohort"
                    disabled={siteFrozen}
                    value={formData.cohort}
                    onChange={(e) => {
                      setFormData({
                        ...formData,
                        cohort: e.target.value,
                      });
                      clearFieldError("cohort");
                    }}
                    className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3 py-2 text-xs text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670] disabled:opacity-50"
                  >
                    {cohorts.map((c) => {
                      const isLocked = c.status !== "Recruiting";
                      return (
                        <option key={c.id} value={c.name} disabled={isLocked}>
                          {c.fullName} {isLocked ? "— Cohort closed" : ""}
                        </option>
                      );
                    })}
                  </select>
                  {fieldErrors.cohort && (
                    <span className="text-[11px] text-[#C92A2A] block mt-1">{fieldErrors.cohort}</span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="screener-her2"
                      className="text-[10px] font-semibold text-[#666666] uppercase block mb-1"
                    >
                      HER2 Status
                    </label>
                    <select
                      id="screener-her2"
                      value={formData.her2Status}
                      onChange={(e) => setFormData({ ...formData, her2Status: e.target.value })}
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2 text-xs font-mono text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                    >
                      <option value="Positive">Positive</option>
                      <option value="Negative">Negative</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="screener-egfr-mut"
                      className="text-[10px] font-semibold text-[#666666] uppercase block mb-1"
                    >
                      EGFR Mutation
                    </label>
                    <select
                      id="screener-egfr-mut"
                      value={formData.egfrMutation}
                      onChange={(e) => {
                        setFormData({ ...formData, egfrMutation: e.target.value });
                        clearFieldError("cohort");
                      }}
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2 text-xs font-mono text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="screener-pdl1"
                      className="text-[10px] font-semibold text-[#666666] uppercase block mb-1"
                    >
                      PD-L1 (%) (0–100)
                    </label>
                    <input
                      id="screener-pdl1"
                      type="number"
                      min={0}
                      max={100}
                      value={formData.pdl1Percent}
                      onChange={(e) => {
                        setFormData({ ...formData, pdl1Percent: e.target.value });
                        clearFieldError("pdl1Percent");
                      }}
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2 text-xs font-mono text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                    />
                    {fieldErrors.pdl1Percent && (
                      <span className="text-[10px] text-[#C92A2A] block mt-1">
                        {fieldErrors.pdl1Percent}
                      </span>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="screener-ecog"
                      className="text-[10px] font-semibold text-[#666666] uppercase block mb-1"
                    >
                      ECOG Status (0–4)
                    </label>
                    <input
                      id="screener-ecog"
                      type="number"
                      min={0}
                      max={4}
                      value={formData.ecogStatus}
                      onChange={(e) => {
                        setFormData({ ...formData, ecogStatus: e.target.value });
                        clearFieldError("ecogStatus");
                      }}
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2 text-xs font-mono text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                    />
                    {fieldErrors.ecogStatus && (
                      <span className="text-[10px] text-[#C92A2A] block mt-1">
                        {fieldErrors.ecogStatus}
                      </span>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="screener-stage"
                      className="text-[10px] font-semibold text-[#666666] uppercase block mb-1"
                    >
                      Cancer Stage
                    </label>
                    <select
                      id="screener-stage"
                      value={formData.cancerStage}
                      onChange={(e) => setFormData({ ...formData, cancerStage: e.target.value })}
                      className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] p-2 text-xs font-mono text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                    >
                      <option value="Stage I">Stage I</option>
                      <option value="Stage II">Stage II</option>
                      <option value="Stage III">Stage III</option>
                      <option value="Stage IV">Stage IV</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 sm:space-y-2.5">
                  <label className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider block">
                    Eligibility criteria checks
                  </label>

                  <label className="flex items-center gap-3 p-2.5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={formData.priorTherapyCompleted}
                      onChange={(e) =>
                        setFormData({ ...formData, priorTherapyCompleted: e.target.checked })
                      }
                      className="accent-[#005670] w-4 h-4 rounded-[2px] focus:ring-2 focus:ring-[#005670]"
                    />
                    <span>Prior standard therapy completed</span>
                  </label>

                  <label className="flex items-center gap-3 p-2.5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={formData.noBrainMetastases}
                      onChange={(e) =>
                        setFormData({ ...formData, noBrainMetastases: e.target.checked })
                      }
                      className="accent-[#005670] w-4 h-4 rounded-[2px] focus:ring-2 focus:ring-[#005670]"
                    />
                    <span>No active brain metastases</span>
                  </label>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="w-full sm:w-1/3 bg-[#F4F9FA] hover:bg-[#FFFFFF] text-[#0F2942] text-xs font-semibold py-2.5 rounded-[2px] border border-[#CBD5E1] transition-colors flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    disabled={siteFrozen}
                    className="w-full sm:w-2/3 bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <span>Review before submit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-4 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#666666] block">
                        Candidate
                      </span>
                      <span className="font-semibold text-[#0F2942]">{formData.name}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#666666] block">
                        Age / Biological Sex
                      </span>
                      <span className="font-mono text-[#0F2942]">
                        {formData.age} yrs · {formData.gender}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#666666] block">
                        Diagnosis
                      </span>
                      <span className="text-[#0F2942]">{formData.indication}</span>
                    </div>
                    <div>
                      <span className="text-[10px] font-mono uppercase text-[#666666] block">
                        Target Cohort
                      </span>
                      <span className="font-mono font-semibold text-[#0F2942]">
                        {formData.cohort}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-[#CBD5E1] space-y-1 text-[11px] font-mono">
                    <span className="text-[10px] uppercase text-[#666666] block">
                      Oncology Biomarkers
                    </span>
                    <div>
                      HER2: <strong>{formData.her2Status}</strong> · EGFR Mutation:{" "}
                      <strong>{formData.egfrMutation}</strong> · PD-L1:{" "}
                      <strong>{formData.pdl1Percent}%</strong> · ECOG:{" "}
                      <strong>{formData.ecogStatus}</strong> · Stage:{" "}
                      <strong>{formData.cancerStage}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="w-full sm:w-1/3 bg-[#F4F9FA] hover:bg-[#FFFFFF] text-[#0F2942] text-xs font-semibold py-2.5 rounded-[2px] border border-[#CBD5E1] transition-colors flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Edit details</span>
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || siteFrozen}
                    className="w-full sm:w-2/3 bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>{submitting ? "Submitting..." : "Submit screening"}</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
