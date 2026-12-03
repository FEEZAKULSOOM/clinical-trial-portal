export default function MetricCards({ candidates = [] }) {
  const total = candidates.length;
  const activeCount = candidates.filter((c) => c.status === "Active").length;
  const pendingCount = candidates.filter((c) => c.status === "Pending").length;
  const screeningCount = candidates.filter((c) => c.status === "Screening").length;

  const her2PositiveCount = candidates.filter(
    (c) => c.biomarkers?.her2Status === "Positive"
  ).length;
  const egfrMutatedCount = candidates.filter(
    (c) => c.biomarkers?.egfrMutation === "Yes"
  ).length;

  return (
    <div className="space-y-3.5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#FFFFFF] p-4 rounded-[2px] border border-[#CBD5E1]">
          <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider">
            Total candidates
          </div>
          <div className="text-2xl font-bold text-[#0F2942] mt-1 font-mono tabular-nums">
            {total}
          </div>
          <span className="text-[10px] text-[#666666]">All loaded records</span>
        </div>

        <div className="bg-[#FFFFFF] p-4 rounded-[2px] border border-[#CBD5E1]">
          <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider">
            Active
          </div>
          <div className="text-2xl font-bold text-[#28A745] mt-1 font-mono tabular-nums">
            {activeCount}
          </div>
          <span className="text-[10px] text-[#666666]">Active on study</span>
        </div>

        <div className="bg-[#FFFFFF] p-4 rounded-[2px] border border-[#CBD5E1]">
          <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider">
            Pending
          </div>
          <div className="text-2xl font-bold text-[#D97706] mt-1 font-mono tabular-nums">
            {pendingCount}
          </div>
          <span className="text-[10px] text-[#666666]">Awaiting review</span>
        </div>

        <div className="bg-[#FFFFFF] p-4 rounded-[2px] border border-[#CBD5E1]">
          <div className="text-[11px] font-semibold text-[#666666] uppercase tracking-wider">
            Screening
          </div>
          <div className="text-2xl font-bold text-[#005670] mt-1 font-mono tabular-nums">
            {screeningCount}
          </div>
          <span className="text-[10px] text-[#666666]">In screening queue</span>
        </div>
      </div>

      <div className="bg-[#FFFFFF] px-4 py-2.5 rounded-[2px] border border-[#CBD5E1] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[10px] uppercase tracking-wider text-[#666666] font-semibold">
          Oncology Biomarker Counts
        </span>
        <span className="text-xs font-bold text-[#0F2942] tabular-nums">
          HER2+: {her2PositiveCount}, EGFR mutated: {egfrMutatedCount}
        </span>
      </div>
    </div>
  );
}