'use client';

import { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  AlertCircle, 
  Search, 
  ChevronRight, 
  ChevronDown,
  Layers, 
  Terminal, 
  Binary,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Cpu,
  FileSpreadsheet,
  Scan,
  Sparkles,
  ArrowDown
} from 'lucide-react';
import { fetchAllStudies, fetchProtocolMatches } from '@/utils/api';

export default function ScannerPage() {
  const [studies, setStudies] = useState([]);
  const [activeStudy, setActiveStudy] = useState(null);
  const [matchReport, setMatchReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matchingInProgress, setMatchingInProgress] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [filterQuery, setFilterQuery] = useState('');

  useEffect(() => {
    const initializePortal = async () => {
      try {
        setLoading(true);
        const data = await fetchAllStudies();
        if (data?.success && data?.data?.length > 0) {
          setStudies(data.data);
          setActiveStudy(data.data[0]);
        }
      } catch (err) {
        console.error('Data pipeline error:', err);
      } finally {
        setLoading(false);
      }
    };
    initializePortal();
  }, []);

  useEffect(() => {
    if (!activeStudy?._id) return;
    const runMatchingScan = async () => {
      try {
        setMatchingInProgress(true);
        const report = await fetchProtocolMatches(activeStudy._id);
        if (report?.success) {
          setMatchReport(report);
          setSelectedCandidate(report.matches?.[0] || null);
        }
      } catch (err) {
        console.error('Match evaluation error:', err);
      } finally {
        setMatchingInProgress(false);
      }
    };
    runMatchingScan();
  }, [activeStudy]);

  const filteredMatches = matchReport?.matches?.filter(m => 
    m?.candidateToken?.toLowerCase().includes(filterQuery.toLowerCase()) ||
    m?.demographics?.cohortSite?.toLowerCase().includes(filterQuery.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-6rem)] w-full items-center justify-center bg-white text-slate-800 font-mono text-xs px-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 sm:px-6 py-4 shadow-sm text-center">
          <Activity className="h-4 w-4 animate-spin text-[#FF6B4A] shrink-0" />
          <span className="font-semibold text-slate-700">SYNCHRONIZING DETERMINISTIC TERMINAL...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full bg-[#FFFFFF] font-sans text-[#0B192C]">

      {/* GLOBAL CLINICAL ENGINEERING GRID BACKGROUND */}
      <div 
        className="pointer-events-none fixed inset-0 opacity-[0.035] z-0"
        style={{
          backgroundImage: 'linear-gradient(#0066CC 1px, transparent 1px), linear-gradient(90deg, #FF6B4A 1px, transparent 1px)',
          backgroundSize: '36px 36px'
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-3.5 sm:px-6 py-6 sm:py-12 space-y-14 sm:space-y-24">

        {/* ============================================================ */}
        {/* SECTION 1: TARGET PROTOCOLS (WITH LASER SCANNER ANIMATION) */}
        {/* ============================================================ */}
        <section className="relative">
          
          {/* Laser Scanner Header Line */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-orange-50/30 p-4 sm:p-8 shadow-xs">
            
            {/* Animated Laser Sweep Beam across this section */}
            <div className="pointer-events-none absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#FF6B4A] to-transparent animate-laser-sweep shadow-[0_0_12px_#FF6B4A]" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 sm:pb-6">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50/80 px-2.5 sm:px-3 py-1 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#FF6B4A]">
                  <Scan className="h-3.5 w-3.5 animate-pulse text-[#FF6B4A]" />
                  <span>SECTION 01 // PROTOCOL FLEET MONITOR</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B192C] mt-2 tracking-tight">
                  Target Clinical Protocols
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  Select an active study below to evaluate matching electronic health records deterministically.
                </p>
              </div>

              <div className="flex items-center gap-2 sm:gap-3">
                <span className="font-mono text-xs font-bold text-slate-500">FLEET CAPACITY:</span>
                <span className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1 sm:px-3.5 sm:py-1.5 font-mono text-xs font-extrabold text-[#0066CC]">
                  {studies.length} ACTIVE STUDIES
                </span>
              </div>
            </div>

            {/* Protocol Multi-Card Grid */}
            <div className="mt-5 sm:mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {studies.map((study) => {
                const isSelected = activeStudy?._id === study._id;
                const fillRatio = Math.min(100, Math.round((study.currentEnrolled / study.recruitmentTarget) * 100));

                return (
                  <div
                    key={study._id}
                    onClick={() => setActiveStudy(study)}
                    className={`group cursor-pointer rounded-2xl border p-4 sm:p-5 transition-all duration-200 ${
                      isSelected
                        ? 'border-[#FF6B4A] bg-orange-50/30 shadow-md ring-1 ring-[#FF6B4A]/30'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`font-mono text-xs font-extrabold ${isSelected ? 'text-[#FF6B4A]' : 'text-slate-600'}`}>
                        {study.protocolId}
                      </span>
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">
                        {study.phase}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-[#0B192C] leading-snug line-clamp-2 min-h-[36px] sm:min-h-[40px]">
                      {study.title}
                    </h3>

                    <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between font-mono text-xs text-slate-500">
                        <span className="truncate max-w-[130px] sm:max-w-[150px] font-sans font-semibold text-slate-700">{study.sponsor}</span>
                        <div className="flex items-center gap-1.5 font-bold">
                          <Users className="h-3.5 w-3.5 text-[#0066CC]" />
                          <span className="text-slate-900">{study.currentEnrolled}</span>
                          <span className="text-slate-300">/</span>
                          <span>{study.recruitmentTarget}</span>
                          <span className="text-[#FF6B4A]">({fillRatio}%)</span>
                        </div>
                      </div>

                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-gradient-to-r from-[#0066CC] to-[#FF6B4A] transition-all duration-500"
                          style={{ width: `${fillRatio}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Scroll Indicator */}
            <div className="mt-6 sm:mt-8 flex justify-center">
              <a
                href="#cohort-stream"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-600 shadow-xs hover:bg-slate-50 transition"
              >
                <span>Proceed to Cohort Stream</span>
                <ArrowDown className="h-3.5 w-3.5 text-[#FF6B4A] animate-bounce" />
              </a>
            </div>

          </div>
        </section>


        {/* ============================================================ */}
        {/* SECTION 2: CANDIDATE COHORT STREAM (BIOMETRIC NODE ANIMATION) */}
        {/* ============================================================ */}
        <section id="cohort-stream" className="relative space-y-5 sm:space-y-6 pt-4 sm:pt-6">

          {/* Biometric Node Stream SVG Background */}
          <div className="pointer-events-none absolute -top-12 inset-x-0 flex justify-between overflow-hidden opacity-60 z-0">
            <div className="animate-node-pulse h-48 w-48 rounded-full bg-orange-300/15 blur-2xl" />
            <div className="animate-node-pulse h-48 w-48 rounded-full bg-blue-300/15 blur-2xl [animation-delay:3s]" />
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#0066CC]">
                <Activity className="h-4 w-4 animate-spin text-[#0066CC]" />
                <span>SECTION 02 // CANDIDATE EHR COHORT STREAM</span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#0B192C] mt-1 tracking-tight">
                Evaluating Records for: <span className="text-[#FF6B4A] font-mono break-all">{activeStudy?.protocolId}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Deterministic matching outcome: {matchReport?.eligibleCandidatesCount || 0} of {matchReport?.totalCandidatesScanned || 0} patients met protocol parameters.
              </p>
            </div>

            {/* Candidate Search Bar */}
            <div className="relative w-full md:w-auto">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search candidate token or site..."
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="h-10 w-full sm:w-72 rounded-xl border border-slate-300 bg-white pl-9 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#0066CC] focus:outline-none shadow-xs"
              />
            </div>
          </div>

          {/* Candidate Cohort Table / List */}
          <div className="relative z-10 space-y-3">
            {filteredMatches.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 sm:p-12 text-center text-xs font-mono text-slate-500">
                NO CANDIDATE EHR PROFILES MATCHED CURRENT FILTER.
              </div>
            ) : (
              filteredMatches.map((cand) => {
                const isSelected = selectedCandidate?.candidateToken === cand.candidateToken;
                const isEligible = cand.isEligible;
                const score = cand.eligibilityScore;

                return (
                  <div
                    key={cand.candidateToken}
                    onClick={() => {
                      setSelectedCandidate(cand);
                      document.getElementById('audit-trail')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`cursor-pointer rounded-2xl border p-4 sm:p-5 transition-all duration-150 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 ${
                      isSelected
                        ? 'border-[#0066CC] bg-blue-50/40 shadow-md ring-1 ring-[#0066CC]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-5">
                      {/* Compatibility Gauge Ring */}
                      <div className={`flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 flex-col items-center justify-center rounded-xl border font-mono text-xs sm:text-sm font-black ${
                        score >= 80
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 shadow-xs'
                          : score >= 60
                          ? 'border-amber-300 bg-amber-50 text-amber-700 shadow-xs'
                          : 'border-rose-300 bg-rose-50 text-rose-700 shadow-xs'
                      }`}>
                        <span>{score}%</span>
                      </div>

                      <div className="space-y-0.5 sm:space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
                          <span className="font-mono text-xs sm:text-sm font-bold text-[#0B192C]">
                            {cand.candidateToken}
                          </span>
                          <span className="text-slate-300">•</span>
                          <span className="text-[11px] sm:text-xs font-semibold text-slate-700">
                            {cand.demographics?.age} yrs, {cand.demographics?.gender}
                          </span>
                        </div>
                        <p className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                          Site Location: {cand.demographics?.cohortSite}
                        </p>
                      </div>
                    </div>

                    {/* Narrative Snippet Preview */}
                    <div className="max-w-md hidden lg:block text-xs text-slate-600 font-mono italic truncate bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">
                      &gt; "{cand.clinicalNotes || 'No intake narrative.'}"
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-0.5 sm:py-1 font-mono text-[10px] sm:text-xs font-bold uppercase border ${
                        isEligible
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-rose-200 bg-rose-50 text-rose-700'
                      }`}>
                        <span className={`h-1.5 sm:h-2 w-1.5 sm:w-2 rounded-full ${isEligible ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        {isEligible ? 'Eligible' : 'Excluded'}
                      </span>

                      <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#0066CC] group-hover:translate-x-1 transition">
                        <span>Inspect Audit</span>
                        <ChevronRight className="h-3.5 sm:h-4 w-3.5 sm:w-4" />
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>


        {/* ============================================================ */}
        {/* SECTION 3: DETAILED ELIGIBILITY AUDIT TRAIL (DIAGNOSTIC WAVE) */}
        {/* ============================================================ */}
        <section id="audit-trail" className="relative space-y-6 sm:space-y-8 pt-4 sm:pt-8">

          {/* Diagnostic Audit SVG Wave Animation */}
          <div className="pointer-events-none absolute inset-x-0 -top-8 flex justify-center overflow-hidden z-0">
            <svg
              className="w-[1200px] h-28 opacity-70"
              viewBox="0 0 1200 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M 0 50 L 300 50 L 330 20 L 350 80 L 370 10 L 390 90 L 410 50 L 800 50 L 830 20 L 850 80 L 870 10 L 890 90 L 910 50 L 1200 50"
                stroke="#E2E8F0"
                strokeWidth="2"
              />
              <path
                d="M 0 50 L 300 50 L 330 20 L 350 80 L 370 10 L 390 90 L 410 50 L 800 50 L 830 20 L 850 80 L 870 10 L 890 90 L 910 50 L 1200 50"
                stroke="#0066CC"
                strokeWidth="3.5"
                strokeLinecap="round"
                className="animate-audit-trace"
                style={{ filter: 'drop-shadow(0 0 10px rgba(0, 102, 204, 0.7))' }}
              />
            </svg>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#FF6B4A]">
                <Binary className="h-4 w-4 text-[#FF6B4A]" />
                <span>SECTION 03 // GRANULAR ELIGIBILITY AUDIT TRAIL</span>
              </div>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#0B192C] mt-1 tracking-tight">
                Candidate Record Verification
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Deterministic rule verification for LOINC biomarkers, ICD-10 ontologies, and protocol contraindications.
              </p>
            </div>

            {selectedCandidate && (
              <div className="inline-flex items-center gap-2 sm:gap-2.5 rounded-xl border border-blue-200 bg-blue-50 px-3 sm:px-4 py-2 font-mono text-[11px] sm:text-xs font-bold text-[#0066CC] shadow-xs break-words">
                <ShieldCheck className="h-4 w-4 text-[#0066CC] shrink-0" />
                <span className="truncate">AUDITING: {selectedCandidate.candidateToken} ({selectedCandidate.demographics?.age} YRS, {selectedCandidate.demographics?.gender})</span>
              </div>
            )}
          </div>

          {selectedCandidate ? (
            <div className="relative z-10 space-y-5 sm:space-y-6">

              {/* Clinical Narrative Banner */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-6 space-y-2">
                <span className="font-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 block">
                  PHYSICIAN INTAKE NARRATIVE NOTES
                </span>
                <p className="font-mono text-xs text-slate-700 leading-relaxed break-words">
                  &gt; "{selectedCandidate.clinicalNotes || 'No notes available for this EHR record.'}"
                </p>
              </div>

              {/* 3 Full-Width Audit Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">

                {/* Metric 1: Contraindications */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <span className="font-mono text-xs font-bold uppercase text-slate-500">Contraindications</span>
                    <span className="font-mono text-xs font-extrabold text-[#FF6B4A]">{selectedCandidate.eligibilityScore}% Match</span>
                  </div>

                  {selectedCandidate.disqualificationReasons?.length > 0 ? (
                    <div className="space-y-2">
                      {selectedCandidate.disqualificationReasons.map((reason, idx) => (
                        <div key={idx} className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800 flex items-start gap-2">
                          <AlertCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                          <span className="break-words">{reason}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 sm:p-4 text-xs text-emerald-800 flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>Zero protocol contraindications detected.</span>
                    </div>
                  )}
                </div>

                {/* Metric 2: Inclusion Checklist */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 shadow-xs">
                  <div className="border-b border-slate-100 pb-3">
                    <span className="font-mono text-xs font-bold uppercase text-slate-500">Inclusion Parameters</span>
                  </div>

                  <div className="space-y-2">
                    {selectedCandidate.auditLog?.inclusionCriteria?.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-2.5 sm:p-3 text-xs">
                        <span className="font-medium text-slate-800 break-words">{item.condition}</span>
                        {item.matched ? (
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-700 shrink-0">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            <span>PASS</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-slate-400 shrink-0">
                            <XCircle className="h-3.5 w-3.5 text-slate-400" />
                            <span>MISSING</span>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Metric 3: LOINC Biomarkers */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 space-y-4 shadow-xs">
                  <div className="border-b border-slate-100 pb-3">
                    <span className="font-mono text-xs font-bold uppercase text-slate-500">Biomarker Observations</span>
                  </div>

                  <div className="space-y-2 sm:space-y-2.5">
                    {selectedCandidate.auditLog?.biomarkerChecks?.map((lab, idx) => (
                      <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50 p-2.5 sm:p-3 text-xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-900 break-words">{lab.biomarker}</span>
                          <span className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold shrink-0 ${
                            lab.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {lab.passed ? 'PASS' : 'FAIL'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between font-mono text-[10px] sm:text-[11px] text-slate-500 border-t border-slate-200/60 pt-1">
                          <span>Observed: <strong className="text-slate-900">{lab.observedValue ?? 'N/A'}</strong></span>
                          <span>Req: {lab.requiredThreshold}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 sm:p-12 text-center text-xs font-mono text-slate-400">
              SELECT A CANDIDATE PROFILE FROM SECTION 02 ABOVE TO POPULATE AUDIT TELEMETRY.
            </div>
          )}
        </section>

      </div>
    </div>
  );
}