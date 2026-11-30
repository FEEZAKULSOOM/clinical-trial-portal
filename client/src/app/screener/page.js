"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
      name: "Cohort B-1",
      fullName: "Cohort B-1: Low Dose 50mg (Solid Tumors)",
      indication: "Solid Tumors",
      status: "Recruiting",
    },
    {
      id: "cohort-b2",
      name: "Cohort B-2",
      fullName: "Cohort B-2: Escalation 100mg (Metastatic Melanoma)",
      indication: "Advanced Metastatic Melanoma",
      status: "Recruiting",
    },
    {
      id: "cohort-b3",
      name: "Cohort B-3",
      fullName: "Cohort B-3: EGFR Targeted 200mg (NSCLC)",
      indication: "Stage II Non-Small Cell Lung Cancer",
      status: "Recruiting",
    },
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

  useEffect(() => {
    if (outcomeResult) {
      document.title = "Screening result · AURA";
    } else {
      document.title = `Screening, step ${step} of ${TOTAL_STEPS} · AURA`;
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

  const goToStep = (nextStep) => {
    setErrorMsg("");
    setFieldErrors({});
    setStep(nextStep);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const getMatchingCohortsForIndication = (indication) =>
    cohorts.filter((c) => c.indication === indication);

  const hasOpenCohortForIndication = (indication) => {
    if (siteFrozen) return false;
    const matches = getMatchingCohortsForIndication(indication);
    return matches.some((c) => c.status === "Recruiting");
  };

  const validateStep1 = () => {
    const nextErrors = {};
    if (siteFrozen) {
      nextErrors.site = "Intake is currently paused for this site.";
    }
    if (!formData.name.trim()) {
      nextErrors.name = "Enter the candidate's full name.";
    }
    const numericAge = Number(formData.age);
    if (!formData.age || Number.isNaN(numericAge) || numericAge < 18 || numericAge > 75) {
      nextErrors.age = "Enter an age between 18 and 75 years.";
    }
    if (!siteFrozen && !hasOpenCohortForIndication(formData.indication)) {
      nextErrors.indication = `No open cohort is currently recruiting for ${formData.indication}.`;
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
    if (formData.hba1c === "" || Number.isNaN(Number(formData.hba1c)) || Number(formData.hba1c) <= 0) {
      nextErrors.hba1c = "Enter a valid HbA1c value greater than 0.";
    }
    if (
      formData.glucose === "" ||
      Number.isNaN(Number(formData.glucose)) ||
      Number(formData.glucose) <= 0
    ) {
      nextErrors.glucose = "Enter a valid glucose value greater than 0.";
    }
    if (formData.egfr === "" || Number.isNaN(Number(formData.egfr)) || Number(formData.egfr) < 0) {
      nextErrors.egfr = "Enter a valid EGFR score of 0 or higher.";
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

  const evaluateScreeningOutcome = (recordId, payload, overrideType) => {
    if (overrideType === "COHORT_CLOSED") {
      return {
        type: "COHORT_CLOSED",
        label: "Cohort closed",
        recordId,
        reason: errorMsg || "Selected cohort or site intake is currently closed or full.",
        nextStep: "Select another open cohort if available, or check back with study administration.",
      };
    }

    const ageOk = Number(payload.age) >= 18 && Number(payload.age) <= 75;
    const glucoseVal = Number(payload.biomarkers?.glucose) || 0;
    const egfrVal = Number(payload.biomarkers?.egfr) || 0;
    const allCriteriaMet =
      ageOk &&
      Boolean(payload.inclusionChecklist?.biomarkerVerified) &&
      Boolean(payload.inclusionChecklist?.priorTherapyCompleted) &&
      Boolean(payload.inclusionChecklist?.noBrainMetastases);

    if (!ageOk) {
      return {
        type: "NOT_ELIGIBLE",
        label: "Not eligible",
        recordId,
        reason: `Candidate age (${payload.age} years) is outside the 18–75 year screening range.`,
        nextStep: "Do not advance to enrollment. Record screening outcome and notify study staff.",
      };
    }

    if (allCriteriaMet && glucoseVal <= 130 && egfrVal >= 40) {
      return {
        type: "PRELIMINARY_MATCH",
        label: "Preliminary match",
        recordId,
        reason: `Initial criteria and biomarker readings are recorded for ${payload.cohort} (${payload.indication}).`,
        nextStep: "Saved to the screening queue for investigator dossier and eligibility review.",
      };
    }

    const reviewReasons = [];
    if (!payload.inclusionChecklist?.biomarkerVerified) {
      reviewReasons.push("biomarker confirmation is unchecked");
    }
    if (!payload.inclusionChecklist?.priorTherapyCompleted) {
      reviewReasons.push("prior standard therapy completion is unchecked");
    }
    if (!payload.inclusionChecklist?.noBrainMetastases) {
      reviewReasons.push("active brain metastases check is unchecked");
    }
    if (glucoseVal > 130 || egfrVal < 40) {
      reviewReasons.push(`biomarker values (Glucose ${glucoseVal} mg/dL, EGFR ${egfrVal}) require review`);
    }

    return {
      type: "NEEDS_REVIEW",
      label: "Needs review",
      recordId,
      reason:
        reviewReasons.length > 0
          ? `Entry saved, but staff review is needed because ${reviewReasons.join("; ")}.`
          : "Entry saved for investigator review before status changes.",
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
      name: formData.name.trim(),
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
        biomarkerVerified: Boolean(formData.biomarkerVerified),
        priorTherapyCompleted: Boolean(formData.priorTherapyCompleted),
        noBrainMetastases: Boolean(formData.noBrainMetastases),
      },
      biomarkers: {
        hba1c: Number(formData.hba1c),
        glucose: Number(formData.glucose),
        egfr: Number(formData.egfr),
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
      name: "",
      age: "",
    }));
  };

  const errorList = Object.values(fieldErrors);
  const matchingCohorts = getMatchingCohortsForIndication(formData.indication);
  const indicationHasOpenCohort = hasOpenCohortForIndication(formData.indication);

  const outcomeStyles = {
    PRELIMINARY_MATCH: {
      badge: "bg-[#477955]/10 text-[#477955] border-[#477955]/30",
      box: "bg-[#477955]/5 border-[#477955]/30",
    },
    NEEDS_REVIEW: {
      badge: "bg-[#C58B39]/15 text-[#8A5A12] border-[#C58B39]/40",
      box: "bg-[#C58B39]/5 border-[#C58B39]/30",
    },
    NOT_ELIGIBLE: {
      badge: "bg-red-50 text-red-700 border-red-200",
      box: "bg-red-50/70 border-red-200",
    },
    COHORT_CLOSED: {
      badge: "bg-[#D96538]/10 text-[#D96538] border-[#D96538]/30",
      box: "bg-[#D96538]/5 border-[#D96538]/30",
    },
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans">
      <Header />

      <main className="flex-1 pt-20 pb-8 px-3 sm:px-6 md:px-8 flex items-center justify-center">
        <div className="w-full max-w-xl bg-white border border-[#E8E0D4] rounded-[2px] p-4 sm:p-6 md:p-8 shadow-sm">
          {/* Header */}
          <div className="border-b border-[#E8E0D4] pb-4 mb-5 sm:mb-6">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-[10px] font-mono text-[#D96538] font-bold uppercase tracking-wider">
                {outcomeResult
                  ? "Screening · Result"
                  : `Screening · Step ${step} of ${TOTAL_STEPS}`}
              </span>
              <span className="text-[10px] sm:text-xs text-[#9E9484] font-mono">
                AURA-2026-ONC
              </span>
            </div>
            <h1 className="text-base sm:text-lg font-bold text-[#1C1917] uppercase tracking-tight mt-1">
              {outcomeResult
                ? "Screening Result"
                : step === 1
                ? "Candidate Pre-Screening · Details"
                : step === 2
                ? "Candidate Pre-Screening · Criteria & Biomarkers"
                : "Candidate Pre-Screening · Review Before Submit"}
            </h1>
            <p className="text-xs text-[#786E5E] mt-1">
              Preliminary screening for Protocol AURA-2026-ONC. This pre-check does not replace
              formal informed consent or site eligibility verification.
            </p>
          </div>

          {/* Privacy Notice on Step 1 */}
          {step === 1 && !outcomeResult && (
            <div className="mb-5 p-3 bg-[#FAF7F2] border border-[#E8E0D4] text-[11px] text-[#786E5E] rounded-[2px] leading-relaxed">
              <strong className="text-[#1C1917]">Privacy notice:</strong> Details entered here are
              used to check initial cohort fit for study staff review. Confirm privacy and consent
              terms with your site study team before entering live patient records.
            </div>
          )}

          {/* Site-Wide Pause Notice */}
          {siteFrozen && (
            <div className="mb-5 p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px] flex items-center gap-2.5">
              <Lock className="w-4 h-4 flex-shrink-0 text-red-600" />
              <span>
                <strong>Intake paused:</strong> New candidate entries are temporarily paused for this
                site.
              </span>
            </div>
          )}

          {/* Validation Error Summary */}
          {(errorList.length > 0 || errorMsg) && !outcomeResult && (
            <div
              role="alert"
              className="mb-5 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-[2px] space-y-1.5"
            >
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg || "Check the following before continuing:"}</span>
              </div>
              {errorList.length > 0 && (
                <ul className="list-disc pl-5 space-y-0.5 text-[11px]">
                  {errorList.map((msg, idx) => (
                    <li key={idx}>{msg}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Result View */}
          {outcomeResult ? (
            <div className="space-y-5">
              <div
                className={`p-4 border rounded-[2px] space-y-2.5 ${
                  outcomeStyles[outcomeResult.type]?.box || "bg-[#FAF7F2] border-[#E8E0D4]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-[2px] border ${
                      outcomeStyles[outcomeResult.type]?.badge || ""
                    }`}
                  >
                    {outcomeResult.label}
                  </span>
                  {outcomeResult.recordId && (
                    <span className="text-xs font-mono font-bold text-[#1C1917]">
                      Record: {outcomeResult.recordId}
                    </span>
                  )}
                </div>

                <div className="text-xs text-[#1C1917] leading-relaxed">
                  <strong className="block text-[11px] uppercase tracking-wider text-[#9E9484] font-mono mb-0.5">
                    Reason
                  </strong>
                  <span>{outcomeResult.reason}</span>
                </div>

                <div className="text-xs text-[#1C1917] leading-relaxed pt-1 border-t border-[#E8E0D4]/70">
                  <strong className="block text-[11px] uppercase tracking-wider text-[#9E9484] font-mono mb-0.5">
                    Next step
                  </strong>
                  <span>{outcomeResult.nextStep}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-1">
                <button
                  type="button"
                  onClick={resetForNewCandidate}
                  className="w-full sm:w-1/2 bg-[#FAF7F2] hover:bg-[#E8E0D4] text-[#1C1917] text-xs font-semibold py-2.5 px-4 rounded-[2px] border border-[#E8E0D4] transition-colors flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Screen another candidate</span>
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/investigator")}
                  className="w-full sm:w-1/2 bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 px-4 rounded-[2px] transition-colors flex items-center justify-center gap-2"
                >
                  <span>Go to Investigator Hub</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : step === 1 ? (
            /* Step 1: Candidate Details + Early Cohort Availability Check */
            <form onSubmit={handleStep1Continue} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="screener-name"
                  className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1"
                >
                  Candidate full name (required)
                </label>
                <input
                  id="screener-name"
                  type="text"
                  disabled={siteFrozen}
                  placeholder="Full name"
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    setFieldErrors((prev) => ({ ...prev, name: undefined }));
                  }}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                />
                <span className="text-[10px] text-[#9E9484] block mt-1">
                  Used to match the screening entry to a candidate record.
                </span>
                {fieldErrors.name && (
                  <span className="text-[11px] text-red-600 block mt-1">{fieldErrors.name}</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label
                    htmlFor="screener-age"
                    className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1"
                  >
                    Age in years (required, 18–75)
                  </label>
                  <input
                    id="screener-age"
                    type="number"
                    min={18}
                    max={75}
                    disabled={siteFrozen}
                    placeholder="Years (18–75)"
                    value={formData.age}
                    onChange={(e) => {
                      setFormData({ ...formData, age: e.target.value });
                      setFieldErrors((prev) => ({ ...prev, age: undefined }));
                    }}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                  />
                  <span className="text-[10px] text-[#9E9484] block mt-1">
                    Eligible screening range: 18–75 years.
                  </span>
                  {fieldErrors.age && (
                    <span className="text-[11px] text-red-600 block mt-1">{fieldErrors.age}</span>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="screener-sex"
                    className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1"
                  >
                    Biological sex (required)
                  </label>
                  <select
                    id="screener-sex"
                    disabled={siteFrozen}
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                  >
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Other">Other</option>
                  </select>
                  <span className="text-[10px] text-[#9E9484] block mt-1">
                    Recorded for baseline study stratification.
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="screener-indication"
                  className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block mb-1"
                >
                  Target indication (required)
                </label>
                <select
                  id="screener-indication"
                  disabled={siteFrozen}
                  value={formData.indication}
                  onChange={(e) => {
                    const nextIndication = e.target.value;
                    const matchingCohort = cohorts.find(
                      (c) => c.indication === nextIndication && c.status === "Recruiting"
                    );
                    setFormData((prev) => ({
                      ...prev,
                      indication: nextIndication,
                      cohort: matchingCohort ? matchingCohort.name : prev.cohort,
                    }));
                    setFieldErrors((prev) => ({ ...prev, indication: undefined }));
                  }}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3.5 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
                >
                  <option value="Stage II Non-Small Cell Lung Cancer">
                    Stage II Non-Small Cell Lung Cancer
                  </option>
                  <option value="HER2+ Invasive Ductal Carcinoma">
                    HER2+ Invasive Ductal Carcinoma
                  </option>
                  <option value="Advanced Metastatic Melanoma">Advanced Metastatic Melanoma</option>
                  <option value="Solid Tumors">Solid Tumors</option>
                </select>
                <div className="mt-1.5 text-[10px] font-mono flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#9E9484]">
                    Cohort check:{" "}
                    <strong className={indicationHasOpenCohort ? "text-[#477955]" : "text-red-600"}>
                      {siteFrozen
                        ? "Site intake paused"
                        : indicationHasOpenCohort
                        ? `Open (${matchingCohorts
                            .filter((c) => c.status === "Recruiting")
                            .map((c) => c.name)
                            .join(", ")})`
                        : "Closed for this indication"}
                    </strong>
                  </span>
                </div>
                {fieldErrors.indication && (
                  <span className="text-[11px] text-red-600 block mt-1">
                    {fieldErrors.indication}
                  </span>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={siteFrozen || !indicationHasOpenCohort}
                  className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>Continue to eligibility criteria</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          ) : step === 2 ? (
            /* Step 2: Cohort Selection, Criteria Checks & Biomarkers */
            <form onSubmit={handleStep2Continue} noValidate className="space-y-4 sm:space-y-5">
              <div>
                <label
                  htmlFor="screener-cohort"
                  className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1"
                >
                  Target cohort and indication (required)
                </label>
                <select
                  id="screener-cohort"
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
                    setFieldErrors((prev) => ({ ...prev, cohort: undefined }));
                  }}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3 py-2 text-xs text-[#1C1917] focus:outline-none focus:border-[#D96538] disabled:opacity-50"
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
                  <span className="text-[11px] text-red-600 block mt-1">{fieldErrors.cohort}</span>
                )}
              </div>

              <div className="space-y-2 sm:space-y-2.5">
                <label className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider block">
                  Eligibility criteria checks
                </label>

                <label className="flex items-start sm:items-center gap-3 p-2.5 sm:p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.biomarkerVerified}
                    onChange={(e) =>
                      setFormData({ ...formData, biomarkerVerified: e.target.checked })
                    }
                    className="accent-[#D96538] w-4 h-4 rounded-[2px] mt-0.5 sm:mt-0 flex-shrink-0"
                  />
                  <span>Biomarker result recorded (EGFR or HER2)</span>
                </label>

                <label className="flex items-start sm:items-center gap-3 p-2.5 sm:p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.priorTherapyCompleted}
                    onChange={(e) =>
                      setFormData({ ...formData, priorTherapyCompleted: e.target.checked })
                    }
                    className="accent-[#D96538] w-4 h-4 rounded-[2px] mt-0.5 sm:mt-0 flex-shrink-0"
                  />
                  <span>Prior standard therapy completed</span>
                </label>

                <label className="flex items-start sm:items-center gap-3 p-2.5 sm:p-3 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={formData.noBrainMetastases}
                    onChange={(e) =>
                      setFormData({ ...formData, noBrainMetastases: e.target.checked })
                    }
                    className="accent-[#D96538] w-4 h-4 rounded-[2px] mt-0.5 sm:mt-0 flex-shrink-0"
                  />
                  <span>No active brain metastases</span>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-1">
                <div>
                  <label
                    htmlFor="screener-hba1c"
                    className="text-[10px] font-semibold text-[#9E9484] uppercase block mb-1"
                  >
                    HbA1c (%) (required)
                  </label>
                  <input
                    id="screener-hba1c"
                    type="number"
                    step="0.1"
                    value={formData.hba1c}
                    onChange={(e) => {
                      setFormData({ ...formData, hba1c: e.target.value });
                      setFieldErrors((prev) => ({ ...prev, hba1c: undefined }));
                    }}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2 text-xs font-mono"
                  />
                  {fieldErrors.hba1c && (
                    <span className="text-[10px] text-red-600 block mt-1">{fieldErrors.hba1c}</span>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="screener-glucose"
                    className="text-[10px] font-semibold text-[#9E9484] uppercase block mb-1"
                  >
                    Glucose (mg/dL) (required)
                  </label>
                  <input
                    id="screener-glucose"
                    type="number"
                    value={formData.glucose}
                    onChange={(e) => {
                      setFormData({ ...formData, glucose: e.target.value });
                      setFieldErrors((prev) => ({ ...prev, glucose: undefined }));
                    }}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2 text-xs font-mono"
                  />
                  {fieldErrors.glucose && (
                    <span className="text-[10px] text-red-600 block mt-1">
                      {fieldErrors.glucose}
                    </span>
                  )}
                </div>
                <div>
                  <label
                    htmlFor="screener-egfr"
                    className="text-[10px] font-semibold text-[#9E9484] uppercase block mb-1"
                  >
                    EGFR (score) (required)
                  </label>
                  <input
                    id="screener-egfr"
                    type="number"
                    value={formData.egfr}
                    onChange={(e) => {
                      setFormData({ ...formData, egfr: e.target.value });
                      setFieldErrors((prev) => ({ ...prev, egfr: undefined }));
                    }}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] p-2 text-xs font-mono"
                  />
                  {fieldErrors.egfr && (
                    <span className="text-[10px] text-red-600 block mt-1">{fieldErrors.egfr}</span>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="relative z-10 touch-manipulation w-full sm:w-1/3 bg-[#FAF7F2] hover:bg-[#E8E0D4] text-[#1C1917] text-xs font-semibold py-2.5 rounded-[2px] border border-[#E8E0D4] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={siteFrozen}
                  className="w-full sm:w-2/3 bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <span>Review before submit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          ) : (
            /* Step 3: Review Before Submit */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-4 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#9E9484] block">
                      Candidate
                    </span>
                    <span className="font-semibold text-[#1C1917]">{formData.name}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#9E9484] block">
                      Age / Biological Sex
                    </span>
                    <span className="font-mono text-[#1C1917]">
                      {formData.age} yrs · {formData.gender}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#9E9484] block">
                      Indication
                    </span>
                    <span className="text-[#1C1917]">{formData.indication}</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#9E9484] block">
                      Target Cohort
                    </span>
                    <span className="font-mono font-semibold text-[#1C1917]">
                      {formData.cohort}
                    </span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#E8E0D4] space-y-1 text-[11px]">
                  <span className="text-[10px] font-mono uppercase text-[#9E9484] block">
                    Criteria & Biomarkers
                  </span>
                  <div>
                    Biomarker recorded (EGFR/HER2):{" "}
                    <strong>{formData.biomarkerVerified ? "Yes" : "No"}</strong>
                  </div>
                  <div>
                    Prior standard therapy completed:{" "}
                    <strong>{formData.priorTherapyCompleted ? "Yes" : "No"}</strong>
                  </div>
                  <div>
                    No active brain metastases:{" "}
                    <strong>{formData.noBrainMetastases ? "Yes" : "No"}</strong>
                  </div>
                  <div className="font-mono pt-1">
                    HbA1c: <strong>{formData.hba1c}%</strong> · Glucose:{" "}
                    <strong>{formData.glucose} mg/dL</strong> · EGFR:{" "}
                    <strong>{formData.egfr}</strong>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2.5 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="w-full sm:w-1/3 bg-[#FAF7F2] hover:bg-[#E8E0D4] text-[#1C1917] text-xs font-semibold py-2.5 rounded-[2px] border border-[#E8E0D4] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit details</span>
                </button>
                <button
                  type="submit"
                  disabled={submitting || siteFrozen}
                  className="w-full sm:w-2/3 bg-[#D96538] hover:bg-[#C2562D] text-white text-xs font-semibold py-2.5 rounded-[2px] transition-colors flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>{submitting ? "Submitting..." : "Submit screening"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
