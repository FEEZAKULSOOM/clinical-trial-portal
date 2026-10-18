import { Binary, ShieldCheck, Activity } from 'lucide-react';

export default function TechnologyPage() {
  return (
    <div className="relative min-h-[calc(100vh-140px)] w-full overflow-hidden bg-slate-50 py-6 sm:py-10 px-3.5 sm:px-6 font-sans text-[#0B192C]">
      
      {/* VIVID ORANGE BIOMARKER / DATA WAVE SVG */}
      <div className="pointer-events-none absolute inset-x-0 top-12 sm:top-16 flex justify-center overflow-hidden z-0">
        <svg
          className="w-[900px] sm:w-[1200px] h-24 sm:h-32 opacity-75"
          viewBox="0 0 1200 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 60 Q 150 10, 300 60 T 600 60 T 900 60 T 1200 60"
            stroke="#FED7AA"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M0 60 Q 150 10, 300 60 T 600 60 T 900 60 T 1200 60"
            stroke="#FF5722"
            strokeWidth="4"
            strokeLinecap="round"
            className="animate-vivid-ecg"
            style={{ filter: 'drop-shadow(0 0 10px rgba(255, 87, 34, 0.7))' }}
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl space-y-6 sm:space-y-8">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-4 sm:pb-5 gap-3 sm:gap-4">
          <div>
            <span className="font-mono text-xs font-bold text-[#FF6B4A] uppercase tracking-wider flex items-center gap-2">
              <Activity className="h-4 w-4 animate-pulse text-[#FF6B4A]" />
              <span>Architecture & Specifications</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-1 tracking-tight">
              DPAI Deterministic Matching Matrix
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Structured data weighting and deterministic rule evaluation parameters for multi-variable EHR cohort discovery.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-orange-200 bg-orange-50/80 px-3 sm:px-3.5 py-1.5 text-xs font-mono font-bold text-[#FF6B4A] shadow-xs self-start sm:self-auto shrink-0">
            <span className="h-2 w-2 rounded-full bg-[#FF6B4A] animate-ping" />
            <span>LIVE PROTOCOL AUDITING</span>
          </div>
        </div>

        {/* Corporate White Table Card - Wrapped with horizontal overflow scroller */}
        <div className="w-full overflow-x-auto clean-scrollbar rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[620px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 font-mono text-[11px] text-slate-600 uppercase tracking-wider">
              <tr>
                <th className="p-3.5 sm:p-4">Layer Name</th>
                <th className="p-3.5 sm:p-4">Description</th>
                <th className="p-3.5 sm:p-4">Weighting</th>
                <th className="p-3.5 sm:p-4">Exclusion Impact</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr className="hover:bg-orange-50/30 transition-colors">
                <td className="p-3.5 sm:p-4 font-bold text-[#0B192C] font-mono">Age Criteria (18–75)</td>
                <td className="p-3.5 sm:p-4 text-slate-600">Strict demographic boundary verification</td>
                <td className="p-3.5 sm:p-4 text-[#FF6B4A] font-mono font-bold">15%</td>
                <td className="p-3.5 sm:p-4 font-semibold text-rose-600">Flagged & Disqualified</td>
              </tr>
              <tr className="hover:bg-orange-50/30 transition-colors">
                <td className="p-3.5 sm:p-4 font-bold text-[#0B192C] font-mono">ICD-10 Diagnoses</td>
                <td className="p-3.5 sm:p-4 text-slate-600">Standardized diagnostic condition presence checks</td>
                <td className="p-3.5 sm:p-4 text-[#FF6B4A] font-mono font-bold">45%</td>
                <td className="p-3.5 sm:p-4 font-semibold text-amber-600">Score Reduced</td>
              </tr>
              <tr className="hover:bg-orange-50/30 transition-colors">
                <td className="p-3.5 sm:p-4 font-bold text-[#0B192C] font-mono">Biomarker Thresholds</td>
                <td className="p-3.5 sm:p-4 text-slate-600">eGFR, HbA1c, NT-proBNP boundary evaluations</td>
                <td className="p-3.5 sm:p-4 text-[#FF6B4A] font-mono font-bold">20%</td>
                <td className="p-3.5 sm:p-4 font-semibold text-rose-600">Immediate Violation</td>
              </tr>
              <tr className="hover:bg-orange-50/30 transition-colors">
                <td className="p-3.5 sm:p-4 font-bold text-[#0B192C] font-mono">Prohibited Regimens</td>
                <td className="p-3.5 sm:p-4 text-slate-600">Contraindicated concurrent pharmaceutical therapies</td>
                <td className="p-3.5 sm:p-4 text-[#FF6B4A] font-mono font-bold">10%</td>
                <td className="p-3.5 sm:p-4 font-semibold text-rose-600">Absolute Contraindication</td>
              </tr>
              <tr className="hover:bg-orange-50/30 transition-colors">
                <td className="p-3.5 sm:p-4 font-bold text-[#0B192C] font-mono">Gender Protocol Cohort</td>
                <td className="p-3.5 sm:p-4 text-slate-600">Biological parameter confirmation against trial specification</td>
                <td className="p-3.5 sm:p-4 text-[#FF6B4A] font-mono font-bold">10%</td>
                <td className="p-3.5 sm:p-4 font-semibold text-rose-600">Disqualified</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-[#FF6B4A]">
              <Binary className="h-4 w-4 shrink-0" />
              <span>LOINC & ICD-10 STANDARDIZATION</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Normalizes heterogeneous electronic health record streams across hospital systems, guaranteeing consistent evaluation across all trial sites.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-2 shadow-xs">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-600">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>DETERMINISTIC REPRODUCIBILITY</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              No black-box models or randomized guessing. Full audit logs preserve exactly why each patient qualified or was excluded for regulatory review.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}