export default function MetricCards({ candidates = [] }) {
  const total = candidates.length;
  const activeCount = candidates.filter((c) => c.status === "Active").length;
  const pendingCount = candidates.filter((c) => c.status === "Pending").length;
  const screeningCount = candidates.filter((c) => c.status === "Screening").length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider">
          Total Screened
        </div>
        <div className="text-2xl font-bold text-[#1C1917] mt-1 font-mono">{total}</div>
        <span className="text-[10px] text-[#477955] font-medium">All Cohorts Active</span>
      </div>

      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider">
          Active Enrolled
        </div>
        <div className="text-2xl font-bold text-[#477955] mt-1 font-mono">{activeCount}</div>
        <span className="text-[10px] text-[#9E9484]">Phase II Target</span>
      </div>

      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider">
          Under Review
        </div>
        <div className="text-2xl font-bold text-[#C58B39] mt-1 font-mono">{pendingCount}</div>
        <span className="text-[10px] text-[#C58B39]">Pending Protocol Gate</span>
      </div>

      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider">
          Intake Screening
        </div>
        <div className="text-2xl font-bold text-[#D96538] mt-1 font-mono">{screeningCount}</div>
        <span className="text-[10px] text-[#9E9484]">Awaiting Evaluation</span>
      </div>
    </div>
  );
}