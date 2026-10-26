export default function AnalyticsPanel() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
      {/* Funnel */}
      <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] mb-4">
          Recruitment Funnel
        </h3>
        <div className="flex items-center gap-1.5 h-20 sm:h-24">
          <div className="flex-1 bg-[#D96538] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-full transition-transform hover:scale-[1.02]">
            <span className="text-xs sm:text-sm font-bold">100.0%</span>
            <span className="text-[9px] sm:text-[10px] opacity-80 mt-0.5">Screened</span>
          </div>
          <div className="flex-1 bg-[#E48761] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-4/5 transition-transform hover:scale-[1.02]">
            <span className="text-xs sm:text-sm font-bold">29.7%</span>
            <span className="text-[9px] sm:text-[10px] opacity-80 mt-0.5">Eligible</span>
          </div>
          <div className="flex-1 bg-[#D2A082] text-white flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-3/5 transition-transform hover:scale-[1.02]">
            <span className="text-xs sm:text-sm font-bold">19.8%</span>
            <span className="text-[9px] sm:text-[10px] opacity-80 mt-0.5">Enrolled</span>
          </div>
          <div className="flex-1 bg-[#E2C7B5] text-[#1C1917] flex flex-col items-center justify-center p-1 sm:p-2 rounded-[2px] h-2/5 transition-transform hover:scale-[1.02]">
            <span className="text-sm font-bold">12.2%</span>
            <span className="text-[9px] sm:text-[10px] text-[#9E9484] mt-0.5">Active</span>
          </div>
        </div>
      </div>

      {/* Biomarker Progress Rings */}
      <div className="bg-[#FFFFFF] p-4 sm:p-6 rounded-[2px] border border-[#E8E0D4]">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1917] mb-4">
          Biomarker Progress
        </h3>
        <div className="flex items-center justify-around gap-2">
          {/* Gauge 1 */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#FAF7F2" strokeWidth="4" fill="none" />
                <circle
                  cx="32" cy="32" r="26" stroke="#477955" strokeWidth="4"
                  strokeDasharray="163.3" strokeDashoffset="35.9" strokeLinecap="round" fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold">78%</span>
            </div>
            <span className="text-[10px] font-medium text-[#9E9484] text-center leading-tight">Hemoglobin HbA1c</span>
          </div>

          {/* Gauge 2 */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#FAF7F2" strokeWidth="4" fill="none" />
                <circle
                  cx="32" cy="32" r="26" stroke="#D96538" strokeWidth="4"
                  strokeDasharray="163.3" strokeDashoffset="89.8" strokeLinecap="round" fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold">45%</span>
            </div>
            <span className="text-[10px] font-medium text-[#9E9484] text-center leading-tight">Glucose Study</span>
          </div>

          {/* Gauge 3 */}
          <div className="flex flex-col items-center gap-1.5">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r="26" stroke="#FAF7F2" strokeWidth="4" fill="none" />
                <circle
                  cx="32" cy="32" r="26" stroke="#C58B39" strokeWidth="4"
                  strokeDasharray="163.3" strokeDashoffset="62.0" strokeLinecap="round" fill="none"
                />
              </svg>
              <span className="absolute text-xs font-bold">62%</span>
            </div>
            <span className="text-[10px] font-medium text-[#9E9484] text-center leading-tight">EGFR Target</span>
          </div>
        </div>
      </div>
    </div>
  );
}