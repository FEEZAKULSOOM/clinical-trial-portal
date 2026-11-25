const CIRCUMFERENCE = 2 * Math.PI * 26; // ~163.36 for r = 26

const clampPercent = (val, fallback = 0) => {
  const num = Number(val);
  if (Number.isNaN(num)) return fallback;
  return Math.max(0, Math.min(100, num));
};

const getStrokeOffset = (percent) => {
  const clamped = clampPercent(percent, 0);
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

  const enrolledCount = candidates.filter((c) =>
    ["Active", "Enrolled"].includes(c.status)
  ).length;

  const activeCount = candidates.filter((c) => c.status === "Active").length;

  const screenedPct = total > 0 ? "100.0" : "0.0";
  const eligiblePct = total > 0 ? ((eligibleCount / total) * 100).toFixed(1) : "0.0";
  const enrolledPct = total > 0 ? ((enrolledCount / total) * 100).toFixed(1) : "0.0";
  const activePct = total > 0 ? ((activeCount / total) * 100).toFixed(1) : "0.0";

  const avgBiomarker = (key, fallbackVal) => {
    const values = candidates
      .map((c) => Number(c.biomarkers?.[key]))
      .filter((v) => !Number.isNaN(v));
    if (values.length === 0) return fallbackVal;
    const sum = values.reduce((acc, v) => acc + v, 0);
    return Math.round(clampPercent(sum / values.length, fallbackVal));
  };

  const hba1cPct = avgBiomarker("hba1c", 78);
  const glucosePct = avgBiomarker("glucose", 45);
  const egfrPct = avgBiomarker("egfr", 62);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
      {/* Funnel */}
      <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
            Recruitment Funnel
          </h3>
          <span className="text-[10px] font-mono text-[#9E9484]">
            {total} subjects
          </span>
        </div>
        <div className="flex items-center gap-1.5 h-20 sm:h-24">
          <div className="flex-1 bg-[#D96538] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-full transition-transform hover:scale-[1.02]">
            <span className="text-xs sm:text-sm font-bold font-mono">{screenedPct}%</span>
            <span className="text-[9px] sm:text-[10px] opacity-80 mt-0.5">Screened</span>
          </div>
          <div className="flex-1 bg-[#E48761] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-4/5 transition-transform hover:scale-[1.02]">
            <span className="text-xs sm:text-sm font-bold font-mono">{eligiblePct}%</span>
            <span className="text-[9px] sm:text-[10px] opacity-80 mt-0.5">Eligible</span>
          </div>
          <div className="flex-1 bg-[#D2A082] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-3/5 transition-transform hover:scale-[1.02]">
            <span className="text-xs sm:text-sm font-bold font-mono">{enrolledPct}%</span>
            <span className="text-[9px] sm:text-[10px] opacity-80 mt-0.5">Enrolled</span>
          </div>
          <div className="flex-1 bg-[#E2C7B5] text-[#1C1917] flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-2/5 transition-transform hover:scale-[1.02]">
            <span className="text-xs sm:text-sm font-bold font-mono">{activePct}%</span>
            <span className="text-[9px] sm:text-[10px] text-[#9E9484] mt-0.5">Active</span>
          </div>
        </div>
      </div>

      {/* Biomarker Progress Rings */}
      <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
            Biomarker Progress
          </h3>
          <span className="text-[10px] font-mono text-[#9E9484]">
            Cohort mean
          </span>
        </div>
        <div className="flex items-center justify-around gap-2">
          {/* Gauge 1 */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#FAF7F2" strokeWidth="4" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="#477955"
                  strokeWidth="4"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={getStrokeOffset(hba1cPct)}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold font-mono">{hba1cPct}%</span>
            </div>
            <span className="text-[10px] font-medium text-[#9E9484] text-center leading-tight">
              Hemoglobin HbA1c
            </span>
          </div>

          {/* Gauge 2 */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#FAF7F2" strokeWidth="4" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="#D96538"
                  strokeWidth="4"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={getStrokeOffset(glucosePct)}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold font-mono">{glucosePct}%</span>
            </div>
            <span className="text-[10px] font-medium text-[#9E9484] text-center leading-tight">
              Glucose Study
            </span>
          </div>

          {/* Gauge 3 */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#FAF7F2" strokeWidth="4" fill="none" />
                <circle
                  cx="32"
                  cy="32"
                  r="26"
                  stroke="#C58B39"
                  strokeWidth="4"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={getStrokeOffset(egfrPct)}
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold font-mono">{egfrPct}%</span>
            </div>
            <span className="text-[10px] font-medium text-[#9E9484] text-center leading-tight">
              EGFR Target
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}