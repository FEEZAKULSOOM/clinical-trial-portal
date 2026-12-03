"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, ArrowLeft } from "lucide-react";

const TERMS_SECTIONS = [
  {
    title: "1. Authorized study scope",
    body: "This workstation supports pre-screening, dossier review, cohort capacity control, and audit inspection for Protocol AURA-2026-ONC at Site US-MA-001.",
  },
  {
    title: "2. Role-scoped permissions",
    body: "Access is enforced by authenticated role: Principal Investigators review dossiers and update candidate status, Site Administrators manage cohorts, and Compliance Officers inspect audit records.",
  },
  {
    title: "3. Screening & cohort rules",
    body: "Submissions require matching oncology biomarker criteria (HER2, EGFR, PD-L1, ECOG, stage) and active cohort availability; paused sites or full cohorts reject new intake.",
  },
  {
    title: "4. Mandatory change rationale",
    body: "Status updates, cohort reassignments, freezes, and candidate archiving require a documented reason and are permanently recorded in the audit log.",
  },
];

const fadeInUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.04,
    },
  },
};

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
    <div className="min-h-screen bg-[#F4F9FA] text-[#0F2942] px-3 sm:px-6 lg:px-8 pt-3 pb-10 sm:pt-5 sm:pb-14 overflow-x-hidden">
      <div className="max-w-4xl mx-auto space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#CBD5E1] pb-4"
        >
          <div className="min-w-0">
            <span className="text-[11px] font-mono font-semibold text-[#005670] block">
              Protocol AURA-2026-ONC · Site US-MA-001
            </span>
            <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-[#0F2942] mt-1 flex items-center gap-2">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-[#005670] shrink-0" />
              <span>Terms of Use</span>
            </h1>
          </div>

          <Link
            href="/"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-[#FFFFFF] hover:bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] px-3 py-2 rounded-[2px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Overview</span>
          </Link>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4"
        >
          {TERMS_SECTIONS.map((section) => (
            <motion.section
              key={section.title}
              variants={fadeInUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-[#FFFFFF] border border-[#CBD5E1] hover:border-[#005670] rounded-[2px] p-4 sm:p-5 space-y-2 transition-colors"
            >
              <h2 className="text-xs font-semibold font-mono text-[#0F2942]">
                {section.title}
              </h2>
              <p className="text-xs text-[#666666] leading-relaxed">{section.body}</p>
            </motion.section>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
