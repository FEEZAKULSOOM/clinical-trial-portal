"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FileText, ArrowLeft } from "lucide-react";

const TERMS_SECTIONS = [
  {
    title: "1. Authorized Study Scope",
    body: "This workstation supports pre-screening, dossier review, cohort capacity control, and audit inspection for Protocol AURA-2026-ONC at Site US-MA-001.",
  },
  {
    title: "2. Role-Scoped Permissions",
    body: "Access is enforced by authenticated role: Principal Investigators review dossiers and update candidate status, Site Administrators manage cohorts, and Compliance Officers inspect audit records.",
  },
  {
    title: "3. Screening & Cohort Rules",
    body: "Submissions require matching oncology biomarker criteria (HER2, EGFR, PD-L1, ECOG, stage) and active cohort availability; paused sites or full cohorts reject new intake.",
  },
  {
    title: "4. Mandatory Change Rationale",
    body: "Status updates, cohort reassignments, freezes, and candidate archiving require a documented reason and are permanently recorded in the audit log.",
  },
];

export default function TermsPage() {
  useEffect(() => {
    document.title = "Terms of Use · AURA Clinical Intelligence";
    const desc =
      "Terms of Use for AURA Clinical Intelligence governing authorized roles, screening rules, and audit logging on Protocol AURA-2026-ONC.";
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
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-[#D96538] shrink-0" />
              <span>Terms of Use</span>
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
          {TERMS_SECTIONS.map((section) => (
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