'use client';

import { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Search, 
  ChevronRight, 
  FileText, 
  ShieldCheck,
  Check,
  Building2,
  Calendar,
  Layers,
  Sparkles,
  SlidersHorizontal,
  ArrowRight
} from 'lucide-react';
import { fetchAllStudies, fetchProtocolMatches } from '@/utils/api';

export default function AcuMatchWorkspace() {
  const [studies, setStudies] = useState([]);
  const [activeStudy, setActiveStudy] = useState(null);
  const [matchReport, setMatchReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matchingInProgress, setMatchingInProgress] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [filterQuery, setFilterQuery] = useState('');

  // Initial Data Retrieval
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

  // Real-Time Evaluation Scanner Pipeline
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
      <div className="flex h-screen w-full items-center justify-center bg-[#F7F9FB] text-slate-500 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white shadow-xs border border-slate-200">
            <Activity className="h-5 w-5 animate-spin text-[#0D7D87]" />
          </div>
          <p className="text-xs font-medium tracking-wide text-slate-600">Initializing Clinical Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FB] text-slate-800 antialiased font-sans">
      
      {/* 1. THE ACUMATCH SIGNATURE HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 px-6 py-3.5 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1720px] flex-wrap items-center justify-between gap-4">
          
          {/* Brand Identity & Scientific Motif */}
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[#A4D3D2] bg-[#E6F3F2] text-[#0E4E55] shadow-2xs">
              {/* Converging Data Node Scientific Motif */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" className="stroke-current stroke-2">
                <circle cx="6" cy="12" r="3" />
                <circle cx="18" cy="7" r="3" />
                <circle cx="18" cy="17" r="3" />
                <path d="M9 12h3m0 0l3-3.5m-3 3.5l3 3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-900">AcuMatch</span>
                <span className="inline-flex items-center gap-1 rounded border border-[#A4D3D2] bg-[#E6F3F2]/60 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0E4E55]">
                  DPAI Engine v2.4
                </span>
              </div>
              <p className="text-xs text-slate-500 font-normal">
                Clinical Trial Protocol Intelligence & Automated Patient Sourcing
              </p>
            </div>
          </div>

          {/* Clinical Telemetry Badges */}
          <div className="flex items-center gap-5 text-xs">
            <div className="flex items-center gap-2 rounded-md border border-slate-200/90 bg-slate-50/80 px-3 py-1.5 shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600"></span>
              </span>
              <span className="text-[11px] font-medium text-slate-700 font-mono">GATEWAY: ACTIVE</span>
            </div>

            <div className="hidden sm:flex items-center gap-2 border-l border-slate-200 pl-4 text-xs font-mono">
              <span className="text-slate-400 uppercase">Registered Cohorts:</span>
              <span className="font-semibold text-slate-900">{studies.length}</span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. THE THREE-PANE CLINICAL WORKSPACE */}
      <main className="mx-auto max-w-[1720px] p-5 lg:p-6">
        <div className="grid grid-cols-12 gap-5 lg:gap-6 items-start">

          {/* PANE 1: TARGET PROTOCOLS (Left Column) */}
          <section className="col-span-12 xl:col-span-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">Target Protocols</h2>
                <span className="rounded-full bg-slate-200/80 px-2 py-0.2 text-[11px] font-mono font-medium text-slate-700">
                  {studies.length}
                </span>
              </div>
              <span className="text-[11px] text-slate-400">Select active cohort</span>
            </div>

            <div className="space-y-2.5">
              {studies.map((study) => {
                const isSelected = activeStudy?._id === study._id;
                const fillRatio = Math.min(100, Math.round((study.currentEnrolled / study.recruitmentTarget) * 100));

                return (
                  <div
                    key={study._id}
                    onClick={() => setActiveStudy(study)}
                    className={`group relative cursor-pointer rounded-xl border p-4 transition-all duration-150 ${
                      isSelected
                        ? 'border-[#0D7D87] bg-white shadow-xs ring-1 ring-[#0D7D87]'
                        : 'border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-2xs'
                    }`}
                  >
                    {/* Header: Token & Phase Tag */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`font-mono text-xs font-semibold tracking-tight ${isSelected ? 'text-[#0E4E55]' : 'text-slate-600'}`}>
                        {study.protocolId}
                      </span>
                      <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-mono font-medium text-slate-600">
                        {study.phase}
                      </span>
                    </div>

                    {/* Scientific Title */}
                    <h3 className="text-xs font-semibold leading-relaxed text-slate-900 group-hover:text-[#0D7D87] line-clamp-2">
                      {study.title}
                    </h3>

                    {/* Sponsor & Progress Indicator */}
                    <div className="mt-3.5 border-t border-slate-100 pt-3">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5 font-mono">
                        <span className="truncate max-w-[170px] text-slate-600 font-sans">{study.sponsor}</span>
                        <div className="flex items-center gap-1 text-slate-700">
                          <Users className="h-3 w-3 text-slate-400" />
                          <span>{study.currentEnrolled} / {study.recruitmentTarget}</span>
                          <span className="text-slate-400">({fillRatio}%)</span>
                        </div>
                      </div>

                      <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div 
                          className="h-full rounded-full bg-[#0D7D87] transition-all duration-300"
                          style={{ width: `${fillRatio}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* PANE 2: CANDIDATE COHORT SCANNER (Center Visual Anchor) */}
          <section className="col-span-12 lg:col-span-7 xl:col-span-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                    Candidate Cohort Scanner
                  </h2>
                  {matchingInProgress && (
                    <Activity className="h-3 w-3 animate-spin text-[#0D7D87]" />
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {matchingInProgress 
                    ? 'Processing protocol evaluation rules...' 
                    : `${matchReport?.eligibleCandidatesCount || 0} of ${matchReport?.totalCandidatesScanned || 0} Met Inclusion Criteria`}
                </p>
              </div>

              {/* Precise Candidate Search Filter */}
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter candidate token or site..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="h-8.5 w-56 rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 transition-colors focus:border-[#0D7D87] focus:outline-none focus:ring-1 focus:ring-[#0D7D87]"
                />
              </div>
            </div>

            {/* Candidate Cohort Scan Rows */}
            <div className="space-y-2">
              {filteredMatches.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-xs text-slate-400 font-mono">
                  NO CANDIDATE EHR RECORDS MATCH THIS PROTOCOL FILTER.
                </div>
              ) : (
                filteredMatches.map((cand) => {
                  const isSelected = selectedCandidate?.candidateToken === cand.candidateToken;
                  const isEligible = cand.isEligible;
                  const score = cand.eligibilityScore;

                  return (
                    <div
                      key={cand.candidateToken}
                      onClick={() => setSelectedCandidate(cand)}
                      className={`group flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-all duration-150 ${
                        isSelected
                          ? 'border-[#0D7D87] bg-[#E6F3F2]/30 shadow-2xs ring-1 ring-[#0D7D87]'
                          : 'border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-2xs'
                      }`}
                    >
                      {/* Left: Score Pill & Candidate Metadata */}
                      <div className="flex items-center gap-3.5">
                        <div className={`flex h-11 w-12 flex-col items-center justify-center rounded-lg border font-mono text-xs font-bold ${
                          score >= 80
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : score >= 60
                            ? 'border-amber-200 bg-amber-50 text-amber-900'
                            : 'border-rose-200 bg-rose-50 text-rose-800'
                        }`}>
                          <span>{score}%</span>
                        </div>

                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-slate-900">
                              {cand.candidateToken}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span className="text-xs text-slate-600 font-medium">
                              {cand.demographics?.age} yrs, {cand.demographics?.gender}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{cand.demographics?.cohortSite}</p>
                        </div>
                      </div>

                      {/* Right: Dual-Cue Eligibility Status Badge */}
                      <div className="flex items-center gap-3">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium border ${
                          isEligible
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-rose-200 bg-rose-50 text-rose-800'
                        }`}>
                          {isEligible ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-700" />
                              <span>Eligible</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-3 w-3 text-rose-700" />
                              <span>Excluded</span>
                            </>
                          )}
                        </span>
                        <ChevronRight className={`h-4 w-4 transition-transform ${isSelected ? 'text-[#0D7D87] translate-x-0.5' : 'text-slate-300 group-hover:text-slate-500'}`} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* PANE 3: ELIGIBILITY AUDIT TRAIL (Clinical Assessment Workspace) */}
          <section className="col-span-12 lg:col-span-5 xl:col-span-3 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Eligibility Audit Trail
              </h2>
              {selectedCandidate && (
                <span className="font-mono text-xs font-semibold text-[#0E4E55]">
                  {selectedCandidate.candidateToken}
                </span>
              )}
            </div>

            {selectedCandidate ? (
              <div className="rounded-xl border border-slate-200/90 bg-white p-4.5 shadow-2xs space-y-4.5">
                
                {/* 1. Candidate Identity & Compatibility Gauge */}
                <div className="border-b border-slate-100 pb-4">
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="text-xs font-medium text-slate-500">Compatibility Rating</span>
                    <span className="font-mono text-base font-bold text-slate-900">
                      {selectedCandidate.eligibilityScore}%
                    </span>
                  </div>

                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        selectedCandidate.eligibilityScore >= 70 ? 'bg-[#0D7D87]' : 'bg-rose-600'
                      }`}
                      style={{ width: `${selectedCandidate.eligibilityScore}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs font-semibold text-slate-700">
                    {selectedCandidate.matchStatus}
                  </p>
                </div>

                {/* 2. Exclusion Warnings & Protocol Contraindications */}
                {selectedCandidate.disqualificationReasons?.length > 0 && (
                  <div className="rounded-lg border border-rose-200 bg-rose-50/70 p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                      <AlertCircle className="h-3.5 w-3.5 text-rose-600" />
                      <span>Protocol Contraindications</span>
                    </div>
                    {selectedCandidate.disqualificationReasons.map((reason, idx) => (
                      <p key={idx} className="text-[11px] leading-relaxed text-rose-800">
                        • {reason}
                      </p>
                    ))}
                  </div>
                )}

                {/* 3. Inclusion Criteria Verification */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    Inclusion Conditions
                  </span>
                  <div className="space-y-1.5">
                    {selectedCandidate.auditLog?.inclusionCriteria?.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-slate-700">{item.condition}</span>
                        {item.matched ? (
                          <div className="flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Matched</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Unmatched</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Laboratory Biomarkers & Requirement Alignments */}
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">
                    Biomarker Laboratory Observations
                  </span>
                  <div className="space-y-1.5">
                    {selectedCandidate.auditLog?.biomarkerChecks?.map((lab, idx) => (
                      <div 
                        key={idx} 
                        className="rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-slate-800">{lab.biomarker}</span>
                          {lab.passed ? (
                            <span className="rounded bg-emerald-100/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                              PASS
                            </span>
                          ) : (
                            <span className="rounded bg-rose-100/70 px-1.5 py-0.5 font-mono text-[10px] font-bold text-rose-800">
                              FAIL
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60 font-mono">
                          <span>OBSERVED: <strong className="text-slate-800">{lab.observedValue ?? 'N/A'}</strong></span>
                          <span>REQ: {lab.requiredThreshold}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 5. Unstructured EHR Intake Narrative Summary */}
                <div className="border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 mb-2">
                    <FileText className="h-3.5 w-3.5 text-[#0D7D87]" />
                    <span>Unstructured EHR Intake Summary</span>
                  </div>
                  <div className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3">
                    <p className="text-xs leading-relaxed text-slate-700 italic">
                      "{selectedCandidate.clinicalNotes}"
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white p-8 text-center text-xs text-slate-400 font-mono">
                SELECT A CANDIDATE FROM THE SCANNER TO AUDIT ELIGIBILITY TELEMETRY.
              </div>
            )}
          </section>

        </div>
      </main>
    </div>
  );
}