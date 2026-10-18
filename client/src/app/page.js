import Link from 'next/link';
import { ArrowRight, CheckCircle2, Shield, Activity, Database } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden bg-gradient-to-b from-orange-50/40 via-white to-slate-50/60 font-sans">
      
      {/* VIVID ORANGE RUNNING HEARTBEAT SVG */}
      <div className="pointer-events-none absolute inset-x-0 top-20 sm:top-28 flex justify-center overflow-hidden z-0">
        <svg
          className="w-[900px] sm:w-[1400px] h-36 sm:h-48 opacity-80"
          viewBox="0 0 1200 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Faint static guide line */}
          <path
            d="M0 80 L350 80 L380 80 L395 50 L410 115 L425 15 L445 145 L460 70 L475 90 L490 80 L750 80 L780 80 L795 50 L810 115 L825 15 L845 145 L860 70 L875 90 L890 80 L1200 80"
            stroke="#FFD6CC"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Vivid traveling orange pulse */}
          <path
            d="M0 80 L350 80 L380 80 L395 50 L410 115 L425 15 L445 145 L460 70 L475 90 L490 80 L750 80 L780 80 L795 50 L810 115 L825 15 L845 145 L860 70 L875 90 L890 80 L1200 80"
            stroke="#FF5722"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-vivid-ecg"
            style={{ filter: 'drop-shadow(0 0 10px rgba(255, 87, 34, 0.8))' }}
          />
        </svg>
      </div>

      {/* FOREGROUND CONTENT */}
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pt-8 sm:pt-12 pb-20 sm:pb-20">
        <div className="mx-auto max-w-4xl text-center space-y-5 sm:space-y-6">
          
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/90 px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#FF6B4A] shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[#FF6B4A] animate-ping" />
            <span>ABOUT ACUMATCH SYSTEMS</span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#0B192C] leading-[1.15]">
            Transforming Clinical Trials With <br className="hidden sm:inline" />
            <span className="text-[#0066CC]">Technology</span> and Site–Focused Solutions.
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base md:text-lg text-slate-600 leading-relaxed px-1">
            Eliminate manual chart queries. AcuMatch automates electronic health record discovery, matching qualified candidate cohorts to multi-parametric pharma protocols deterministically.
          </p>

          {/* Action buttons stack full-width on mobile, side-by-side on sm+ */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full max-w-xs sm:max-w-none mx-auto pt-2">
            <Link
              href="/contact"
              className="w-full sm:w-auto text-center rounded-lg bg-[#FF6B4A] px-7 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#ea5533] transition"
            >
              Schedule a Demo
            </Link>
            <Link
              href="/scanner"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-800 shadow-xs hover:bg-slate-50 transition"
            >
              <span>Explore Decision Terminal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 pt-3 sm:pt-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> HIPAA Compliant
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> LOINC & ICD-10 Ontologies
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" /> 100% Deterministic Matching
            </span>
          </div>

        </div>

        {/* Feature Grid */}
        <div className="mt-10 sm:mt-14 rounded-2xl border border-slate-200/90 bg-white/90 p-5 sm:p-8 shadow-xl backdrop-blur-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            
            <div className="space-y-3 md:pr-6">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#0066CC] flex items-center justify-center">
                <Database className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#0B192C]">Automated EHR Sourcing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Connect directly into hospital network telemetry streams to evaluate complex patient records within milliseconds.
              </p>
            </div>

            <div className="space-y-3 pt-6 md:pt-0 md:px-6">
              <div className="h-10 w-10 rounded-xl bg-orange-50 text-[#FF6B4A] flex items-center justify-center">
                <Shield className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#0B192C]">Full Audit Verification</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every inclusion check and laboratory contraindication is logged transparently for regulatory compliance.
              </p>
            </div>

            <div className="space-y-3 pt-6 md:pt-0 md:pl-6">
              <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Activity className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-[#0B192C]">Deterministic DPAI Logic</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Rules-based decision trees eliminate LLM hallucination risks in high-stakes clinical protocol recruitment.
              </p>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}