export default function CandidateTable({ candidates, selectedPatient, setSelectedPatient }) {
  return (
    <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4] w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
          Active Candidates
        </h3>
        <span className="text-[11px] text-[#9E9484] font-mono">
          {candidates.length} dossiers loaded
        </span>
      </div>

      <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
        <table className="w-full min-w-[620px] text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#E8E0D4] text-[#9E9484] uppercase tracking-wider text-[10px]">
              <th className="pb-3 font-semibold">ID</th>
              <th className="pb-3 font-semibold">Patient Name</th>
              <th className="pb-3 font-semibold">Cohort</th>
              <th className="pb-3 font-semibold">Vitals Status</th>
              <th className="pb-3 font-semibold">Last Updated</th>
              <th className="pb-3 font-semibold">Status</th>
              <th className="pb-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E0D4]/60">
            {candidates.map((c) => {
              const isSelected = selectedPatient?.patientId === c.patientId;
              return (
                <tr
                  key={c.patientId}
                  onClick={() => setSelectedPatient(c)}
                  className={`cursor-pointer transition-colors ${
                    isSelected ? "bg-[#FAF7F2]" : "hover:bg-[#FAF7F2]/50"
                  }`}
                >
                  <td className="py-3.5 font-mono font-medium text-[#1C1917]">{c.patientId}</td>
                  <td className="py-3.5 font-semibold text-[#1C1917]">{c.name}</td>
                  <td className="py-3.5 text-[#9E9484]">{c.cohort}</td>
                  <td className="py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#477955]" />
                      {c.vitals?.status || "Normal"}
                    </span>
                  </td>
                  <td className="py-3.5 text-[#9E9484]">{c.lastUpdated || "Just now"}</td>
                  <td className="py-3.5">
                    <span
                      className={`px-2.5 py-1 text-[10px] font-bold rounded-[2px] tracking-wide uppercase ${
                        c.status === "Active"
                          ? "bg-[#477955] text-white"
                          : c.status === "Screening"
                          ? "bg-[#D96538] text-white"
                          : "bg-[#C58B39]/20 text-[#C58B39]"
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-right text-[#9E9484] hover:text-[#1C1917] font-mono">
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