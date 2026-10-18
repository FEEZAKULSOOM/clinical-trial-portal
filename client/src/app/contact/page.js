'use client';

import { useState } from 'react';
import { 
  Send, 
  CheckCircle2, 
  ShieldCheck, 
  Activity, 
  Dna, 
  Plus,
  Crosshair,
  Radio,
  X
} from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    sponsorName: '',
    protocolCode: '',
    therapeuticArea: 'Cardiology (Heart Failure)',
    targetCohortSize: '100',
    clinicalNotes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="relative min-h-[calc(100vh-80px)] w-full overflow-hidden bg-[#FBFDFF] py-6 sm:py-12 px-3.5 sm:px-6 font-sans text-[#0B192C]">
      
      {/* ========================================================= */}
      {/* --- AMBIENT MEDICAL BACKGROUND WITH FLOATING SYMBOLS --- */}
      {/* ========================================================= */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        
        {/* Subtle Clinical Coordinate Grid */}
        <div 
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: 'linear-gradient(#0066CC 1px, transparent 1px), linear-gradient(90deg, #FF6B4A 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />

        {/* Ambient Warm Orange & Blue Glowing Orbs */}
        <div className="animate-halo-pulse absolute -top-16 -left-16 h-[460px] w-[460px] rounded-full bg-gradient-to-br from-orange-400/20 via-amber-200/15 to-transparent blur-3xl" />
        <div className="animate-halo-pulse absolute -bottom-20 -right-20 h-[500px] w-[500px] rounded-full bg-gradient-to-tl from-sky-400/15 via-orange-300/15 to-transparent blur-3xl [animation-delay:2s]" />

        {/* --- FLOATING MEDICAL SIGNS (NO CARDS / BOXES) --- */}

        {/* Left Floating Sign: Medical Plus / Cross (Glowing Orange) */}
        <div className="animate-med-float hidden lg:flex absolute left-12 top-28 items-center gap-2 text-[#FF6B4A]/70">
          <div className="relative flex items-center justify-center">
            <span className="absolute h-8 w-8 rounded-full bg-orange-400/20 animate-ping" />
            <Plus className="h-7 w-7 text-[#FF6B4A] stroke-[2.5]" />
          </div>
          <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-[#FF6B4A]">
            PROTOCOL_INTAKE
          </span>
        </div>

        {/* Left Floating Sign: Rotating DNA Helix */}
        <div className="animate-med-float-rev hidden lg:flex absolute left-16 bottom-32 items-center gap-2.5 text-[#FF6B4A]/60">
          <Dna className="h-8 w-8 text-[#FF6B4A] animate-spin [animation-duration:14s]" />
          <span className="font-mono text-[10px] tracking-wider text-slate-400">
            ONTOLOGY // ICD-10
          </span>
        </div>

        {/* Right Floating Sign: Medical Radar Target Crosshair */}
        <div className="animate-med-float hidden lg:flex absolute right-12 top-32 items-center gap-2 text-[#0066CC]/70">
          <span className="font-mono text-[10px] font-bold tracking-widest uppercase text-[#0066CC]">
            CRITERIA_SCAN
          </span>
          <div className="relative flex items-center justify-center">
            <span className="absolute h-8 w-8 rounded-full bg-blue-400/20 animate-ping [animation-delay:1s]" />
            <Crosshair className="h-7 w-7 text-[#0066CC] stroke-[2.5] animate-spin [animation-duration:20s]" />
          </div>
        </div>

        {/* Right Floating Sign: Pulse Radio Wave Beacon */}
        <div className="animate-med-float-rev hidden lg:flex absolute right-16 bottom-28 items-center gap-2.5 text-slate-400">
          <Radio className="h-6 w-6 text-[#FF6B4A] animate-pulse" />
          <span className="font-mono text-[10px] tracking-wider text-slate-400">
            EHR TELEMETRY ACTIVE
          </span>
        </div>

        {/* Left Side Continuous Running Heartbeat Line */}
        <svg
          className="absolute left-0 top-1/2 -translate-y-1/2 w-[300px] h-[120px] opacity-80 hidden lg:block"
          viewBox="0 0 300 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M 0 60 L 100 60 L 115 40 L 125 85 L 140 10 L 155 105 L 170 45 L 180 70 L 190 60 L 300 60"
            stroke="#FED7AA"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 0 60 L 100 60 L 115 40 L 125 85 L 140 10 L 155 105 L 170 45 L 180 70 L 190 60 L 300 60"
            stroke="#FF5722"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-ecg-active"
            style={{ filter: 'drop-shadow(0 0 8px rgba(255, 87, 34, 0.75))' }}
          />
        </svg>

        {/* Right Side Continuous Running Heartbeat Line */}
        <svg
          className="absolute right-0 top-1/2 -translate-y-1/2 w-[300px] h-[120px] opacity-80 hidden lg:block"
          viewBox="0 0 300 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M 0 60 L 100 60 L 115 40 L 125 85 L 140 10 L 155 105 L 170 45 L 180 70 L 190 60 L 300 60"
            stroke="#FED7AA"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M 0 60 L 100 60 L 115 40 L 125 85 L 140 10 L 155 105 L 170 45 L 180 70 L 190 60 L 300 60"
            stroke="#FF5722"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-ecg-active"
            style={{ filter: 'drop-shadow(0 0 8px rgba(255, 87, 34, 0.75))' }}
          />
        </svg>

      </div>

      {/* ========================================================= */}
      {/* --- INTAKE FORM CONTAINER --- */}
      {/* ========================================================= */}
      <div className="relative z-10 mx-auto max-w-3xl rounded-2xl sm:rounded-3xl border border-slate-200/90 bg-white/95 p-5 sm:p-11 shadow-xl backdrop-blur-md space-y-6 sm:space-y-7">
        
        {/* Header */}
        <div className="border-b border-slate-100 pb-4 sm:pb-5">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-orange-200 bg-orange-50/80 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-mono font-bold uppercase tracking-wider text-[#FF6B4A]">
            <span className="h-2 w-2 rounded-full bg-[#FF6B4A] animate-ping" />
            <span>SPONSOR PROTOCOL INTAKE PORTAL</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0B192C] tracking-tight mt-2.5 leading-tight">
            Sponsor Protocol Intake Form
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
            Submit clinical trial criteria to evaluate real-time cohort availability across participating hospital networks.
          </p>
        </div>

       {submitted ? (
  <div className="relative rounded-2xl border border-emerald-200 bg-emerald-50/90 p-6 sm:p-8 text-center space-y-4">
    {/* Top-Right Cross (Dismiss) Button */}
    <button
      type="button"
      onClick={() => setSubmitted(false)}
      aria-label="Dismiss confirmation"
      className="absolute top-3.5 right-3.5 rounded-lg p-1.5 text-emerald-700/70 hover:text-emerald-900 hover:bg-emerald-100/60 transition cursor-pointer"
    >
      <X className="h-5 w-5" />
    </button>

    <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
    <h3 className="text-lg font-bold text-slate-900">Protocol Intake Successfully Logged</h3>
    <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
      Evaluation rules for study <strong className="text-[#FF6B4A] font-mono">{formData.protocolCode || 'ACTIVE-TRIAL'}</strong> have been queued into the DPAI clinical pipeline.
    </p>

    {/* Reset / Submit Another Button */}
    <div className="pt-2">
      <button
        type="button"
        onClick={() => {
          setFormData({
            sponsorName: '',
            protocolCode: '',
            therapeuticArea: 'Cardiology (Heart Failure)',
            targetCohortSize: '100',
            clinicalNotes: ''
          });
          setSubmitted(false);
        }}
        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-800 shadow-xs hover:bg-emerald-50 transition cursor-pointer"
      >
        Submit Another Protocol
      </button>
    </div>
  </div>
): (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 text-xs font-sans">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Sponsor / CRO Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Novis Health Sciences"
                  value={formData.sponsorName}
                  onChange={(e) => setFormData({ ...formData, sponsorName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#FF6B4A] focus:bg-white focus:outline-none transition shadow-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Protocol Identifier</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. PROTO-CARD-2026-C4"
                  value={formData.protocolCode}
                  onChange={(e) => setFormData({ ...formData, protocolCode: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#FF6B4A] focus:bg-white focus:outline-none transition shadow-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">Therapeutic Area</label>
                <select
                  value={formData.therapeuticArea}
                  onChange={(e) => setFormData({ ...formData, therapeuticArea: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3 text-xs text-slate-900 focus:border-[#FF6B4A] focus:bg-white focus:outline-none transition shadow-xs"
                >
                  <option value="Cardiology (Heart Failure)">Cardiology (Heart Failure)</option>
                  <option value="Oncology (Solid Tumors)">Oncology (Solid Tumors)</option>
                  <option value="Endocrinology (Type 2 Diabetes)">Endocrinology (Type 2 Diabetes)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1.5">
                  Target Cohort Sizing: <span className="text-[#FF6B4A] font-mono font-bold text-sm">{formData.targetCohortSize}</span> Patients
                </label>
                <input
                  type="range"
                  min="10"
                  max="500"
                  value={formData.targetCohortSize}
                  onChange={(e) => setFormData({ ...formData, targetCohortSize: e.target.value })}
                  className="w-full mt-2 sm:mt-3.5 accent-[#FF6B4A]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Clinical Eligibility Narrative (Protocol Criteria)
              </label>
              <textarea
                rows={4}
                required
                placeholder="Enter inclusion/exclusion criteria, required LOINC biomarker cutoffs, and prohibited concurrent medications..."
                value={formData.clinicalNotes}
                onChange={(e) => setFormData({ ...formData, clinicalNotes: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#FF6B4A] focus:bg-white focus:outline-none transition leading-relaxed font-mono shadow-xs"
              />
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2 text-[11px] text-slate-500 font-medium">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Encrypted under HIPAA & 21 CFR Part 11 protocols</span>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF6B4A] px-7 py-3.5 text-xs font-bold text-white shadow-md transition hover:bg-[#ea5533] cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>Generate Matching Logic</span>
              </button>
            </div>

          </form>
        )}

      </div>

    </div>
  );
}