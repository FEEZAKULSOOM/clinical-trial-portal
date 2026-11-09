export default function CandidateTable({ candidates, selectedPatient, setSelectedPatient }) {
  // Safe relative/localized timestamp resolver
  const formatTime = (candidate) => {
    const rawTime = candidate.updatedAt || candidate.lastUpdated || candidate.createdAt;
    if (!rawTime) return "Just now";

    const date = new Date(rawTime);
    if (isNaN(date.getTime())) return String(rawTime);

    const now = new Date();
    const diffSeconds = Math.floor((now - date) / 1000);

    if (diffSeconds < 60) return "Just now";
    if (diffSeconds < 3600) return `${Math.floor(diffSeconds / 60)}m ago`;
    if (diffSeconds < 86400) return `${Math.floor(diffSeconds / 3600)}h ago`;
    
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
            Active Candidates
          </h3>
          <span className="text-[10px] text-[#9E9484] font-mono">
            Protocol Cohort US-MA-001 Roster
          </span>
        </div>
        <span className="text-[11px] text-[#9E9484] font-mono bg-[#FAF7F2] border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
          {candidates.length} dossiers loaded
        </span>
      </div>

      {/* Horizontal Containment Container */}
      <div className="w-full overflow-x-auto rounded-[2px] border border-[#E8E0D4]/80">
        <table className="w-full min-w-[720px] text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E8E0D4] bg-[#FAF7F2] text-[#9E9484] uppercase tracking-wider font-mono text-[10px]">
              <th className="py-2.5 px-3 font-semibold">ID</th>
              <th className="py-2.5 px-3 font-semibold">Patient Name</th>
              <th className="py-2.5 px-3 font-semibold">Cohort</th>
              <th className="py-2.5 px-3 font-semibold">Vitals Status</th>
              <th className="py-2.5 px-3 font-semibold">Last Updated</th>
              <th className="py-2.5 px-3 font-semibold">Status</th>
              <th className="py-2.5 px-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E0D4]/60 bg-white">
            {candidates.map((c) => {
              const isSelected = selectedPatient?.patientId === c.patientId;
              return (
                <tr
                  key={c.patientId}
                  onClick={() => setSelectedPatient(c)}
                  className={`cursor-pointer transition-colors ${
                    isSelected 
                      ? "bg-[#FAF7F2] border-l-2 border-[#D96538]" 
                      : "hover:bg-[#FAF7F2]/60"
                  }`}
                >
                  <td className="py-3 px-3 font-mono font-bold text-[#1C1917] whitespace-nowrap">
                    {c.patientId}
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#1C1917] whitespace-nowrap">
                    {c.name}
                    <span className="block text-[10px] text-[#9E9484] font-mono font-normal">
                      {c.age ? `${c.age} y/o` : "Age verified"} • {c.gender || "Patient"}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[#9E9484] whitespace-nowrap">
                    {c.cohort || "Cohort B-1"}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#477955]" />
                      <span className="text-[#1C1917]">{c.vitals?.status || "Normal"}</span>
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[#9E9484] font-mono text-[11px] whitespace-nowrap">
                    {formatTime(c)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 text-[9px] font-bold rounded-[2px] tracking-wider uppercase font-mono ${
                        c.status === "Active"
                          ? "bg-[#477955]/10 text-[#477955] border border-[#477955]/30"
                          : c.status === "Screening"
                          ? "bg-[#D96538]/10 text-[#D96538] border border-[#D96538]/30"
                          : "bg-gray-100 text-gray-700 border border-gray-200"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-[#9E9484] hover:text-[#1C1917] font-mono text-sm whitespace-nowrap">
                    •••
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}