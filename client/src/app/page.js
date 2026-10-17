'use client';

import { useState, useEffect } from 'react';
import { 
  Activity, 
  Users, 
  FlaskConical, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Search, 
  ChevronRight,
  Stethoscope
} from 'lucide-react';
import { fetchAllStudies, fetchProtocolMatches } from '@/utils/api';

export default function ClinicalCommandCenter() {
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
        if (data.success && data.data.length > 0) {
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
        if (report.success) {
          setMatchReport(report);
          setSelectedCandidate(report.matches[0] || null);
        }
      } catch (err) {
        console.error('Match evaluation error:', err);
      } finally {
        setMatchingInProgress(false);
      }
    };
    runMatchingScan();
  }, [activeStudy]);

  const filteredMatches = matchReport?.matches.filter(m => 
    m.candidateToken.toLowerCase().includes(filterQuery.toLowerCase()) ||
    m.demographics.cohortSite.toLowerCase().includes(filterQuery.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-950 text-slate-400">
        <div className="flex flex-col items-center gap-3">
          <Activity className="h-8 w-8 animate-spin text-clinical-teal" />
          <p className="font-mono text-sm tracking-wider uppercase">Initializing Clinical Telemetry...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-clinical-teal/30">

<header className="sticky top-0 z-50 border-b border-slate-800/80 bg-slate-950/80 px-6 py-4 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-clinical-teal/30 bg-clinical-teal/10 text-clinical-teal">
              <FlaskConical className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold tracking-tight text-white">AcuMatch</h1>
                <span className="rounded border border-clinical-teal/40 bg-clinical-teal/10 px-2 py-0.5 font-mono text-[10px] text-clinical-teal uppercase">
                  v1.0 DPAI Engine
                </span>
              </div>
              <p className="text-xs text-slate-400">Real-Time Medical Record Scanner & Protocol Criteria Evaluator</p>
            </div>
          </div>

          <div className="flex items-center gap-6 font-mono text-xs">
            <div className="border-l border-slate-800 pl-4">
              <span className="text-slate-400">System Gateway:</span>
              <span className="ml-2 font-medium text-clinical-emerald">Connected</span>
            </div>
            <div className="border-l border-slate-800 pl-4">
              <span className="text-slate-400">Active Protocols:</span>
              <span className="ml-2 font-medium text-white">{studies.length}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-12 gap-6 p-6">
        {/* Protocol Explorer */}
        <section className="col-span-12 xl:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">Target Protocols</h2>
            <span className="text-xs text-slate-400 font-mono">{studies.length} registered</span>
          </div>

          <div className="space-y-3">
            {studies.map((study) => {
              const isSelected = activeStudy?._id === study._id;
              return (
                <div
                  key={study._id}
                  onClick={() => setActiveStudy(study)}
                  className={`cursor-pointer rounded-xl border p-4 transition-all duration-200 ${
                    isSelected
                      ? 'border-clinical-teal/60 bg-slate-850 shadow-lg shadow-clinical-teal/5'
                      : 'border-slate-800 bg-slate-900/50 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-mono text-clinical-teal font-medium">{study.protocolId}</span>
                    <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-300">
                      {study.phase}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium leading-snug text-slate-200 line-clamp-2">{study.title}</h3>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-3">
                    <span>{study.sponsor}</span>
                    <div className="flex items-center gap-1.5 font-mono">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      <span>{study.currentEnrolled}/{study.recruitmentTarget}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Matched Candidate Cohort */}
        <section className="col-span-12 lg:col-span-7 xl:col-span-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
                Candidate Cohort Scanner
              </h2>
              <p className="text-xs text-slate-400">
                {matchingInProgress ? 'Scanning EHR nodes...' : `${matchReport?.eligibleCandidatesCount || 0} of ${matchReport?.totalCandidatesScanned || 0} Met Inclusion Criteria`}
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search token / site..."
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="h-8 rounded-lg border border-slate-800 bg-slate-900 pl-8 pr-3 text-xs text-slate-200 placeholder:text-slate-400 focus:border-clinical-teal focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredMatches.map((cand) => {
              const isSelected = selectedCandidate?.candidateToken === cand.candidateToken;
              const isHigh = cand.eligibilityScore >= 80;
              const isMed = cand.eligibilityScore >= 60 && cand.eligibilityScore < 80;

              return (
                <div
                  key={cand.candidateToken}
                  onClick={() => setSelectedCandidate(cand)}
                  className={`flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-all ${
                    isSelected
                      ? 'border-clinical-teal bg-slate-850'
                      : 'border-slate-800/90 bg-slate-900/60 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg font-mono text-sm font-semibold ${
                      isHigh
                        ? 'border border-clinical-emerald/30 bg-clinical-emerald/10 text-clinical-emerald'
                        : isMed
                        ? 'border border-clinical-amber/30 bg-clinical-amber/10 text-clinical-amber'
                        : 'border border-clinical-rose/30 bg-clinical-rose/10 text-clinical-rose'
                    }`}>
                      {cand.eligibilityScore}%
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-white">{cand.candidateToken}</span>
                        <span className="text-[11px] text-slate-400">
                          {cand.demographics.age}y • {cand.demographics.gender}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{cand.demographics.cohortSite}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`text-[11px] px-2 py-0.5 rounded border ${
                      cand.isEligible
                        ? 'border-clinical-emerald/30 bg-clinical-emerald/10 text-clinical-emerald'
                        : 'border-clinical-rose/30 bg-clinical-rose/10 text-clinical-rose'
                    }`}>
                      {cand.isEligible ? 'Eligible' : 'Excluded'}
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-400" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Deep EHR Protocol Audit Inspector */}
        <section className="col-span-12 lg:col-span-5 xl:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              Eligibility Audit Trail
            </h2>
            <span className="font-mono text-xs text-clinical-teal">{selectedCandidate?.candidateToken}</span>
          </div>

          {selectedCandidate ? (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-5">
              <div className="border-b border-slate-800 pb-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-400">Compatibility Rating</span>
                  <span className="font-mono text-sm font-semibold text-white">{selectedCandidate.eligibilityScore}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${
                      selectedCandidate.eligibilityScore >= 70 ? 'bg-clinical-emerald' : 'bg-clinical-rose'
                    }`}
                    style={{ width: `${selectedCandidate.eligibilityScore}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-300 font-medium">{selectedCandidate.matchStatus}</p>
              </div>

              {selectedCandidate.disqualificationReasons.length > 0 && (
                <div className="rounded-lg border border-clinical-rose/30 bg-clinical-rose/10 p-3 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-clinical-rose">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    <span>Protocol Contraindications</span>
                  </div>
                  {selectedCandidate.disqualificationReasons.map((reason, idx) => (
                    <p key={idx} className="text-[11px] text-clinical-rose/90 leading-tight">• {reason}</p>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-400">Inclusion Conditions Check</span>
                <div className="space-y-1.5">
                  {selectedCandidate.auditLog.inclusionCriteria.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between rounded bg-slate-850 px-2.5 py-1.5 text-xs">
                      <span className="text-slate-300">{item.condition}</span>
                      {item.matched ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-clinical-emerald" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-medium text-slate-400">Biomarker Lab Evaluations</span>
                <div className="space-y-1.5">
                  {selectedCandidate.auditLog.biomarkerChecks.map((lab, idx) => (
                    <div key={idx} className="rounded bg-slate-850 p-2 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-slate-200">{lab.biomarker}</span>
                        {lab.passed ? (
                          <span className="text-clinical-emerald font-mono text-[10px]">PASS</span>
                        ) : (
                          <span className="text-clinical-rose font-mono text-[10px]">FAIL</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>Observed: {lab.observedValue ?? 'N/A'}</span>
                        <span>Req: {lab.requiredThreshold}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-1.5">
                  <Stethoscope className="h-3.5 w-3.5 text-clinical-teal" />
                  <span>Unstructured EHR Intake Summary</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed italic bg-slate-850/60 p-2.5 rounded border border-slate-800">
                  "{selectedCandidate.clinicalNotes}"
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-800 p-8 text-center text-xs text-slate-400">
              Select a candidate from the cohort scanner to inspect eligibility telemetry.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}