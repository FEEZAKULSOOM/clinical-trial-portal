const CIRCUMFERENCE = 2 * Math.PI * 26; // ~163.36 for r = 26

const clampRatio = (val, max, fallback = 0) => {
  const num = Number(val);
  if (Number.isNaN(num)) return fallback;
  return Math.max(0, Math.min(100, (num / max) * 100));
};

const getStrokeOffset = (percent) => {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0));
  return CIRCUMFERENCE - (clamped / 100) * CIRCUMFERENCE;
};

export default function AnalyticsPanel({ candidates = [] }) {
  const total = candidates.length;

  const eligibleCount = candidates.filter((c) => {
    const checklist = c.inclusionChecklist || {};
    return (
      checklist.ageVerified &&
      checklist.biomarkerVerified &&
      checklist.priorTherapyCompleted &&
      checklist.noBrainMetastases
    );
  }).length;

  const activeCount = candidates.filter((c) => c.status === "Active").length;
  const pendingOrActiveCount = candidates.filter((c) =>
    ["Active", "Pending"].includes(c.status)
  ).length;

  const screenedPct = total > 0 ? "100.0" : "0.0";
  const eligiblePct = total > 0 ? ((eligibleCount / total) * 100).toFixed(1) : "0.0";
  const reviewedPct = total > 0 ? ((pendingOrActiveCount / total) * 100).toFixed(1) : "0.0";
  const activePct = total > 0 ? ((activeCount / total) * 100).toFixed(1) : "0.0";

  // Oncology biomarker metrics
  const her2PositiveCount = candidates.filter(
    (c) => c.biomarkers?.her2Status === "Positive"
  ).length;
  const egfrMutatedCount = candidates.filter(
    (c) => c.biomarkers?.egfrMutation === "Yes"
  ).length;

  const her2PositivePct =
    total > 0 ? Number(((her2PositiveCount / total) * 100).toFixed(1)) : 0;
  const egfrMutatedPct =
    total > 0 ? Number(((egfrMutatedCount / total) * 100).toFixed(1)) : 0;

  const pdl1Values = candidates
    .map((c) => Number(c.biomarkers?.pdl1Percent))
    .filter((v) => !Number.isNaN(v));
  const pdl1Avg =
    pdl1Values.length > 0
      ? Number((pdl1Values.reduce((acc, v) => acc + v, 0) / pdl1Values.length).toFixed(1))
      : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
      {/* Stage Breakdown */}
      <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold tracking-wider text-[#0F2942]">
            Candidate stages
          </h3>
          <span className="text-[11px] font-mono text-[#666666] tabular-nums">
            {total} {total === 1 ? "candidate" : "candidates"}
          </span>
        </div>
        <div className="flex items-center gap-1.5 h-20 sm:h-24">
          <div className="flex-1 bg-[#005670] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-full">
            <span className="text-xs sm:text-sm font-bold font-mono tabular-nums">
              {screenedPct}%
            </span>
            <span className="text-[9px] sm:text-[10px] opacity-90 mt-0.5">Screened</span>
          </div>
          <div className="flex-1 bg-[#00A8B5] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-4/5">
            <span className="text-xs sm:text-sm font-bold font-mono tabular-nums">
              {eligiblePct}%
            </span>
            <span className="text-[9px] sm:text-[10px] opacity-90 mt-0.5">Checklist met</span>
          </div>
          <div className="flex-1 bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-3/5">
            <span className="text-xs sm:text-sm font-bold font-mono tabular-nums">
              {reviewedPct}%
            </span>
            <span className="text-[9px] sm:text-[10px] text-[#666666] mt-0.5">Pending/Active</span>
          </div>
          <div className="flex-1 bg-[#FFFFFF] text-[#0F2942] border border-[#CBD5E1] flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-2/5">
            <span className="text-xs sm:text-sm font-bold font-mono tabular-nums">
              {activePct}%
            </span>
            <span className="text-[9px] sm:text-[10px] text-[#666666] mt-0.5">Active</span>
          </div>
        </div>
      </div>

      {/* Oncology Biomarker Profile */}
      <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#CBD5E1]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold tracking-wider text-[#0F2942]">
            Oncology biomarkers
          </h3>
          <span className="text-[11px] font-mono text-[#666666]">Loaded cohort profile</span>
        </div>
        <div className="flex items-center justify-around gap-2">
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#F4F9FA" strokeWidth="4" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="#28A745"
                  strokeWidth="4"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={getStrokeOffset(clampRatio(her2PositivePct, 100, 0))}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold font-mono text-[#0F2942] tabular-nums">
                {her2PositiveCount}
              </span>
            </div>
            <span className="text-[10px] font-medium text-[#666666] text-center leading-tight">
              HER2+ ({her2PositivePct}%)
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#F4F9FA" strokeWidth="4" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="#005670"
                  strokeWidth="4"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={getStrokeOffset(clampRatio(egfrMutatedPct, 100, 0))}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold font-mono text-[#0F2942] tabular-nums">
                {egfrMutatedCount}
              </span>
            </div>
            <span className="text-[10px] font-medium text-[#666666] text-center leading-tight">
              EGFR Mut. ({egfrMutatedPct}%)
            </span>
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#F4F9FA" strokeWidth="4" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="#D97706"
                  strokeWidth="4"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={getStrokeOffset(clampRatio(pdl1Avg, 100, 0))}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold font-mono text-[#0F2942] tabular-nums">
                {pdl1Avg}%
              </span>
            </div>
            <span className="text-[10px] font-medium text-[#666666] text-center leading-tight">
              Mean PD-L1 (%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}