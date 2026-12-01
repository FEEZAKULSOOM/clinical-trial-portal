"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Shield, ArrowLeft } from "lucide-react";

const PRIVACY_SECTIONS = [
  {
    title: "1. Role-Only Attribution",
    body: "Audit logs and operational actions attribute events to study roles (Principal Investigator, Site Administrator, Compliance Officer) rather than personal staff names.",
  },
  {
    title: "2. Candidate & Biomarker Scope",
    body: "Pre-screening records store coded candidate IDs, cohort assignments, eligibility checklists, and oncology biomarkers (HER2, EGFR, PD-L1, ECOG, stage) strictly for study screening.",
  },
  {
    title: "3. Simulated Telemetry",
    body: "ECG waveforms and sample vital readings are labeled DEMO DATA for display and workflow verification only and do not connect to live patient monitors.",
  },
  {
    title: "4. Audit Trail Integrity",
    body: "Status updates, checklist changes, and cohort modifications are stored in an append-only SHA-256 hash chain with timestamps and stated reasons for compliance review.",
  },
];

export default function PrivacyPage() {
  useEffect(() => {
    document.title = "Privacy Policy · AURA Clinical Intelligence";
    const desc =
      "Privacy Policy for AURA Clinical Intelligence covering role-only attribution, candidate screening scope, and audit records.";
    let metaTag = document.querySelector('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement("meta");
      metaTag.setAttribute("name", "description");
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute("content", desc);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E5E4] pb-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#D96538] block">
              Protocol AURA-2026-ONC · Site US-MA-001
            </span>
            <h1 className="text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#1C1917] mt-1 flex items-center gap-2">
              <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-[#D96538] shrink-0" />
              <span>Privacy Policy</span>
            </h1>
          </div>

          <Link
            href="/"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] px-3 py-2 rounded-[2px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Overview</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {PRIVACY_SECTIONS.map((section) => (
            <section
              key={section.title}
              className="bg-white border border-[#E7E5E4] rounded-[2px] p-4 sm:p-5 space-y-2"
            >
              <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-[#1C1917]">
                {section.title}
              </h2>
              <p className="text-xs text-[#57534E] leading-relaxed">{section.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}