"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Activity, ArrowLeft } from "lucide-react";

const ABOUT_MODULES = [
  {
    title: "Pre-Screening Intake",
    body: "A three-step intake workflow captures candidate demographics, oncology biomarkers (HER2, EGFR, PD-L1, ECOG, stage), and cohort eligibility checks.",
  },
  {
    title: "Investigator Hub",
    body: "Principal Investigators inspect candidate dossiers, verify eligibility criteria, review DEMO DATA telemetry previews, and record status decisions.",
  },
  {
    title: "Cohort Governance",
    body: "Site Administrators configure cohort quotas, pause or reopen intake, reassign cohorts, and archive records with mandatory rationale.",
  },
  {
    title: "Compliance Audit Trail",
    body: "Compliance Officers filter recorded mutations, verify the SHA-256 hash chain, and export CSV audit logs for regulatory review.",
  },
];

export default function AboutPage() {
  useEffect(() => {
    document.title = "About · AURA";
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] px-3 sm:px-6 lg:px-8 py-6 sm:py-10">
      <div className="max-w-4xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8E0D4] pb-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#D96538] block">
              Protocol AURA-2026-ONC · Site US-MA-001
            </span>
            <h1 className="text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#1C1917] mt-1 flex items-center gap-2">
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-[#D96538] shrink-0" />
              <span>About AURA Workstation</span>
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
          {ABOUT_MODULES.map((item) => (
            <section
              key={item.title}
              className="bg-white border border-[#E8E0D4] rounded-[2px] p-4 sm:p-5 space-y-2"
            >
              <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-[#1C1917]">
                {item.title}
              </h2>
              <p className="text-xs text-[#786E5E] leading-relaxed">{item.body}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}