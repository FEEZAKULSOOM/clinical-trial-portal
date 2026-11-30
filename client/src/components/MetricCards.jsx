export default function MetricCards({ candidates = [] }) {
  const total = candidates.length;
  const activeCount = candidates.filter((c) => c.status === "Active").length;
  const pendingCount = candidates.filter((c) => c.status === "Pending").length;
  const screeningCount = candidates.filter((c) => c.status === "Screening").length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#786E5E] uppercase tracking-wider">
          Total candidates
        </div>
        <div className="text-2xl font-bold text-[#1C1917] mt-1 font-mono tabular-nums">
          {total}
        </div>
        <span className="text-[10px] text-[#786E5E]">All loaded records</span>
      </div>

      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#786E5E] uppercase tracking-wider">
          Active
        </div>
        <div className="text-2xl font-bold text-[#477955] mt-1 font-mono tabular-nums">
          {activeCount}
        </div>
        <span className="text-[10px] text-[#786E5E]">Active on study</span>
      </div>

      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#786E5E] uppercase tracking-wider">
          Pending
        </div>
        <div className="text-2xl font-bold text-[#8A5A12] mt-1 font-mono tabular-nums">
          {pendingCount}
        </div>
        <span className="text-[10px] text-[#786E5E]">Awaiting review</span>
      </div>

      <div className="bg-white p-4 rounded-[2px] border border-[#E8E0D4]">
        <div className="text-[11px] font-semibold text-[#786E5E] uppercase tracking-wider">
          Screening
        </div>
        <div className="text-2xl font-bold text-[#D96538] mt-1 font-mono tabular-nums">
          {screeningCount}
        </div>
        <span className="text-[10px] text-[#786E5E]">In screening queue</span>
      </div>
    </div>
  );
}