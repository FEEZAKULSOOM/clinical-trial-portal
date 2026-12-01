"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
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

const ROADMAP_ITEMS = [
  {
    phase: "Current Phase",
    detail:
      "Protocol AURA-2026-ONC screening, investigator review, cohort controls, and SHA-256 audit verification at Site US-MA-001.",
  },
  {
    phase: "Next Phase",
    detail:
      "Multi-site cohort capacity visibility, structured export templates, and expanded biomarker rule presets.",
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

export default function AboutPage() {
  useEffect(() => {
    document.title = "About · AURA Clinical Intelligence";
    const desc =
      "Overview of AURA Clinical Intelligence modules, staff roles, and roadmap for Protocol AURA-2026-ONC.";
    let metaTag = document.querySelector('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement("meta");
      metaTag.setAttribute("name", "description");
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute("content", desc);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] px-3 sm:px-6 lg:px-8 pt-3 pb-10 sm:pt-5 sm:pb-14 overflow-x-hidden">
      <div className="max-w-4xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E5E4] pb-4"
        >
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
            className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E7E5E4] px-3 py-2 rounded-[2px] text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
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
          {ABOUT_MODULES.map((item) => (
            <motion.section
              key={item.title}
              variants={fadeInUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-white border border-[#E7E5E4] hover:border-[#D96538] rounded-[2px] p-4 sm:p-5 space-y-2 transition-colors"
            >
              <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-[#1C1917]">
                {item.title}
              </h2>
              <p className="text-xs text-[#57534E] leading-relaxed">{item.body}</p>
            </motion.section>
          ))}
        </motion.div>

        <motion.section
          id="roadmap"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white border border-[#E7E5E4] rounded-[2px] p-4 sm:p-5 space-y-3 scroll-mt-20"
        >
          <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-[#1C1917]">
            Roadmap
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ROADMAP_ITEMS.map((stepItem) => (
              <motion.div
                key={stepItem.phase}
                whileHover={{ y: -3, transition: { duration: 0.2 } }}
                className="p-3 bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] space-y-1"
              >
                <span className="text-[11px] font-mono font-bold uppercase text-[#D96538] block">
                  {stepItem.phase}
                </span>
                <p className="text-xs text-[#57534E] leading-relaxed">{stepItem.detail}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}