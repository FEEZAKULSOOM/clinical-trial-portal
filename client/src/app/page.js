"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import ClinicalBackground from "@/components/ClinicalBackground";
import {
  Activity,
  ShieldCheck,
  Users,
  Sliders,
  ArrowRight,
  Lock,
  CheckCircle2,
  ChevronRight,
  ChevronDown,
  X,
} from "lucide-react";

const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05,
    },
  },
};

const wordReveal = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function HomePage() {
  const [pilotOpen, setPilotOpen] = useState(false);
  const [pilotSubmitted, setPilotSubmitted] = useState(false);
  const [pilotForm, setPilotForm] = useState({
    organization: "",
    workEmail: "",
    roleFocus: "Principal Investigator",
    notes: "",
  });

  useEffect(() => {
    document.title = "AURA Clinical Intelligence · Clinical Trial Screening & Cohort Operations";
  }, []);

  const scrollToModules = () => {
    const el = document.getElementById("modules-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handlePilotSubmit = (e) => {
    e.preventDefault();
    setPilotSubmitted(true);
  };

  return (
    <div className="min-h-screen -mt-16 bg-[#F4F9FA] text-[#0F2942] flex flex-col font-sans selection:bg-[#00A8B5]/20 selection:text-[#0F2942] overflow-x-hidden">
      <ClinicalBackground />

      {/* Top Protocol Ribbon */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b border-[#CBD5E1] bg-[#F4F9FA] px-3 sm:px-4 py-1.5 text-[10px] font-mono flex items-center justify-between text-[#666666]"
      >
        <div className="flex items-center gap-2 truncate">
          <span className="w-2 h-2 rounded-full bg-[#00A8B5] inline-block flex-shrink-0" />
          <span className="truncate">PROTOCOL AURA-2026-ONC · SITE US-MA-001</span>
        </div>
        <div className="hidden md:flex items-center gap-4 flex-shrink-0">
          <span>STUDY AURA-2026-ONC</span>
          <span>SITE US-MA-001</span>
          <button
            type="button"
            onClick={() => {
              setPilotSubmitted(false);
              setPilotOpen(true);
            }}
            className="text-[#005670] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px] px-1"
          >
            Request a pilot
          </button>
        </div>
      </motion.div>

      {/* Hero Section: Two-Column Desktop Split */}
      <section
        id="platform"
        className="relative px-3 sm:px-6 lg:px-8 pt-8 sm:pt-14 md:pt-18 pb-12 sm:pb-16 max-w-[1400px] mx-auto w-full scroll-mt-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Headline, Copy & Side-by-Side Buttons */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="lg:col-span-6 space-y-4 sm:space-y-6"
          >
            <motion.div variants={fadeInUp}>
              <span className="inline-flex items-center gap-2 bg-[#FFFFFF] border border-[#CBD5E1] px-2.5 py-1 rounded-[2px] text-[#005670] text-[10px] sm:text-xs font-mono font-semibold">
                Study AURA-2026-ONC · Site US-MA-001
              </span>
            </motion.div>

            <motion.h1
              variants={staggerContainer}
              className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-[#0F2942] leading-[1.12] break-words"
            >
              <motion.span variants={wordReveal} className="inline-block mr-2 sm:mr-3">
                Clinical screening
              </motion.span>
              <br />
              <motion.span variants={wordReveal} className="inline-block text-[#005670] mr-2 sm:mr-3">
                &amp; cohort
              </motion.span>
              <motion.span variants={wordReveal} className="inline-block">
                workstation
              </motion.span>
            </motion.h1>

            <motion.p
              variants={fadeInUp}
              className="text-xs sm:text-sm md:text-base text-[#666666] leading-relaxed max-w-2xl font-normal"
            >
              Workspace for screening study candidates, reviewing investigator dossiers, managing cohort
              quotas and recruitment holds, and inspecting recorded changes for Protocol AURA-2026-ONC.
            </motion.p>

            {/* Three Buttons Side by Side */}
            <motion.div
              variants={fadeInUp}
              className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/login"
                  className="inline-flex w-auto bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold px-4 sm:px-5 py-2.5 sm:py-3 rounded-[2px] transition-colors items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                >
                  <span>Sign in</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </motion.div>

              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/screener"
                  className="inline-flex w-auto bg-[#FFFFFF] hover:bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] text-xs font-semibold px-4 sm:px-5 py-2.5 sm:py-3 rounded-[2px] transition-colors items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                >
                  <span>Start screening</span>
                </Link>
              </motion.div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={scrollToModules}
                className="inline-flex w-auto bg-[#FFFFFF] hover:bg-[#F4F9FA] text-[#0F2942] border border-[#CBD5E1] text-xs font-semibold px-4 sm:px-5 py-2.5 sm:py-3 rounded-[2px] transition-colors items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <span>View modules</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#666666]" />
              </motion.button>
            </motion.div>
          </motion.div>

          {/* Right Column: Dashboard & Simulated Telemetry Preview Box */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] p-3.5 sm:p-5 md:p-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 sm:pb-4 border-b border-[#CBD5E1] gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#005670] flex-shrink-0" />
                <span className="text-[11px] sm:text-xs font-semibold font-mono text-[#0F2942]">
                  Dashboard &amp; telemetry preview
                </span>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-2 text-[10px] sm:text-[11px] font-mono text-[#666666]">
                <span>Lead-II ECG</span>
                <span className="text-[#0F2942] font-semibold bg-[#F4F9FA] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px]">
                  DEMO DATA
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-xs font-mono mt-3">
              <div className="p-2 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px]">
                <span className="text-[#666666] text-[10px] block">Owner</span>
                <span className="font-semibold text-[#0F2942] text-[11px]">Principal Investigator</span>
              </div>
              <div className="p-2 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px]">
                <span className="text-[#666666] text-[10px] block">Biomarkers</span>
                <span className="font-semibold text-[#0F2942] text-[11px]">HER2 · EGFR · PD-L1</span>
              </div>
              <div className="p-2 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px]">
                <span className="text-[#666666] text-[10px] block">Audit chain</span>
                <span className="font-semibold text-[#005670] text-[11px]">SHA-256 chain</span>
              </div>
            </div>

            <div className="py-4 sm:py-6 flex items-center justify-center relative overflow-hidden bg-[#F4F9FA] my-3 sm:my-4 rounded-[2px] border border-[#CBD5E1]">
              <svg
                viewBox="0 0 1200 120"
                className="w-full h-20 sm:h-28 stroke-[#005670] fill-none stroke-[2.2]"
                preserveAspectRatio="none"
                aria-label="Simulated ECG waveform preview labeled DEMO DATA"
              >
                <path
                  className="animate-ecg"
                  d="M 0,60 L 100,60 L 110,40 L 120,80 L 130,15 L 145,105 L 155,50 L 165,60 L 300,60 L 310,40 L 320,80 L 330,15 L 345,105 L 355,50 L 365,60 L 500,60 L 510,40 L 520,80 L 530,15 L 545,105 L 555,50 L 565,60 L 700,60 L 710,40 L 720,80 L 730,15 L 745,105 L 755,50 L 765,60 L 900,60 L 910,40 L 920,80 L 930,15 L 945,105 L 955,50 L 965,60 L 1100,60 L 1110,40 L 1120,80 L 1130,15 L 1145,105 L 1155,50 L 1165,60 L 1200,60"
                />
              </svg>
              <div className="absolute top-2 right-2.5 font-mono text-[9px] sm:text-[10px] font-semibold text-[#0F2942] bg-[#FFFFFF] px-2 py-0.5 rounded-[2px] border border-[#CBD5E1]">
                DEMO DATA · Simulated waveform for display only
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs font-mono pt-1">
              <div className="p-2 sm:p-0">
                <span className="text-[#666666] text-[10px] block">Study</span>
                <span className="font-semibold text-[#0F2942] text-xs sm:text-sm">AURA-2026-ONC</span>
              </div>
              <div className="p-2 sm:p-0">
                <span className="text-[#666666] text-[10px] block">Site</span>
                <span className="font-semibold text-[#0F2942] text-xs sm:text-sm">US-MA-001</span>
              </div>
              <div className="p-2 sm:p-0">
                <span className="text-[#666666] text-[10px] block">Screening</span>
                <span className="font-semibold text-[#0F2942] text-xs sm:text-sm">3 steps</span>
              </div>
              <div className="p-2 sm:p-0">
                <span className="text-[#666666] text-[10px] block">Data mode</span>
                <span className="font-semibold text-[#0F2942] text-xs sm:text-sm">DEMO DATA</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Modules Section */}
      <section
        id="modules-section"
        className="bg-[#FFFFFF] border-y border-[#CBD5E1] py-10 sm:py-16 md:py-20 px-3 sm:px-6 lg:px-8 scroll-mt-6"
      >
        <div className="max-w-[1400px] mx-auto space-y-6 sm:space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-[11px] font-mono font-semibold text-[#005670]">
              Study modules
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-[#0F2942] mt-1">
              Available workspaces
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/investigator"
                className="group p-4 sm:p-5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] flex flex-col justify-between hover:border-[#005670] transition-all h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-[#FFFFFF] border border-[#CBD5E1] text-[#005670] flex items-center justify-center rounded-[2px]">
                      <Activity className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#666666] bg-[#FFFFFF] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px]">
                      Sign in required · Principal Investigator
                    </span>
                  </div>
                  <h3 className="text-sm font-bold tracking-tight text-[#0F2942] group-hover:text-[#005670] transition-colors">
                    Investigator Hub
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    Review candidate records, inclusion checks, vitals, and status updates.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#CBD5E1] flex items-center justify-between text-xs font-semibold text-[#0F2942] mt-5">
                  <span>Sign in to review candidates</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/admin"
                className="group p-4 sm:p-5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] flex flex-col justify-between hover:border-[#005670] transition-all h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-[#FFFFFF] border border-[#CBD5E1] text-[#005670] flex items-center justify-center rounded-[2px]">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#666666] bg-[#FFFFFF] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px]">
                      Sign in required · Site Administrator
                    </span>
                  </div>
                  <h3 className="text-sm font-bold tracking-tight text-[#0F2942] group-hover:text-[#005670] transition-colors">
                    Cohorts
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    Adjust cohort capacity, freeze or reopen intake, and record reasons for changes.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#CBD5E1] flex items-center justify-between text-xs font-semibold text-[#0F2942] mt-5">
                  <span>Sign in to manage cohorts</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/screener"
                className="group p-4 sm:p-5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] flex flex-col justify-between hover:border-[#005670] transition-all h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-[#FFFFFF] border border-[#CBD5E1] text-[#005670] flex items-center justify-center rounded-[2px]">
                      <Users className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#005670] font-semibold bg-[#FFFFFF] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px]">
                      Open intake
                    </span>
                  </div>
                  <h3 className="text-sm font-bold tracking-tight text-[#0F2942] group-hover:text-[#005670] transition-colors">
                    Screening
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    Complete the three-step pre-screening form for candidate details and biomarkers.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#CBD5E1] flex items-center justify-between text-xs font-semibold text-[#0F2942] mt-5">
                  <span>Start screening</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/audit"
                className="group p-4 sm:p-5 bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] flex flex-col justify-between hover:border-[#005670] transition-all h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-[#FFFFFF] border border-[#CBD5E1] text-[#005670] flex items-center justify-center rounded-[2px]">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#666666] bg-[#FFFFFF] border border-[#CBD5E1] px-2 py-0.5 rounded-[2px]">
                      Sign in required · Compliance Officer
                    </span>
                  </div>
                  <h3 className="text-sm font-bold tracking-tight text-[#0F2942] group-hover:text-[#005670] transition-colors">
                    Audit trail
                  </h3>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    View recorded status and cohort changes, filter entries, and export CSV records.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#CBD5E1] flex items-center justify-between text-xs font-semibold text-[#0F2942] mt-5">
                  <span>Sign in to view audit trail</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Governance Highlights */}
      <section className="py-10 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-[1400px] mx-auto w-full">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6"
        >
          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#005670] text-xs font-semibold font-mono">
              <CheckCircle2 className="w-4 h-4 text-[#005670]" />
              <span>Recorded changes</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-[#0F2942]">
              Who changed what and why
            </h4>
            <p className="text-xs text-[#666666] leading-relaxed">
              Status updates, checklist verifications, cohort moves, and withdrawals record the
              role, timestamp, previous and new values, and stated reason.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#005670] text-xs font-semibold font-mono">
              <Lock className="w-4 h-4 text-[#005670]" />
              <span>Cohort limits</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-[#0F2942]">
              Capacity and freeze controls
            </h4>
            <p className="text-xs text-[#666666] leading-relaxed">
              Site Administrators manage cohort quotas and intake freezes so screening checks current
              availability before enrollment moves forward.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#005670] text-xs font-semibold font-mono">
              <Users className="w-4 h-4 text-[#005670]" />
              <span>Role-based access</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold text-[#0F2942]">
              Scoped staff workspaces
            </h4>
            <p className="text-xs text-[#666666] leading-relaxed">
              Principal Investigators review candidate dossiers, Site Administrators manage cohorts,
              and Compliance Officers inspect and export the change log.
            </p>
          </motion.div>
        </motion.div>
      </section>

      {/* Request a Pilot Modal */}
      {pilotOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pilot-dialog-title"
          className="fixed inset-0 bg-[#0F2942]/40 flex items-center justify-center p-4 z-50"
        >
          <div className="bg-[#FFFFFF] border border-[#CBD5E1] max-w-md w-full rounded-[2px] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#CBD5E1] pb-3">
              <h2
                id="pilot-dialog-title"
                className="text-xs font-semibold font-mono text-[#0F2942]"
              >
                Request a pilot · AURA-2026-ONC
              </h2>
              <button
                type="button"
                onClick={() => setPilotOpen(false)}
                aria-label="Close pilot dialog"
                className="text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pilotSubmitted ? (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-[#F4F9FA] border border-[#CBD5E1] text-[#0F2942] rounded-[2px]">
                  Pilot request recorded for <strong>{pilotForm.organization || "your site"}</strong>.
                </div>
                <button
                  type="button"
                  onClick={() => setPilotOpen(false)}
                  className="w-full bg-[#005670] hover:bg-[#00A8B5] text-white font-semibold py-2 rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handlePilotSubmit} className="space-y-3 text-xs">
                <div>
                  <label htmlFor="pilot-org" className="block font-mono text-[10px] uppercase text-[#666666] mb-1">
                    Institution or Site Name (required)
                  </label>
                  <input
                    id="pilot-org"
                    type="text"
                    required
                    value={pilotForm.organization}
                    onChange={(e) => setPilotForm({ ...pilotForm, organization: e.target.value })}
                    className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3 py-2 text-xs text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  />
                </div>

                <div>
                  <label htmlFor="pilot-email" className="block font-mono text-[10px] uppercase text-[#666666] mb-1">
                    Work Email (required)
                  </label>
                  <input
                    id="pilot-email"
                    type="email"
                    required
                    value={pilotForm.workEmail}
                    onChange={(e) => setPilotForm({ ...pilotForm, workEmail: e.target.value })}
                    className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3 py-2 text-xs text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  />
                </div>

                <div>
                  <label htmlFor="pilot-role" className="block font-mono text-[10px] uppercase text-[#666666] mb-1">
                    Primary Role
                  </label>
                  <select
                    id="pilot-role"
                    value={pilotForm.roleFocus}
                    onChange={(e) => setPilotForm({ ...pilotForm, roleFocus: e.target.value })}
                    className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3 py-2 text-xs text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    <option value="Principal Investigator">Principal Investigator</option>
                    <option value="Site Administrator">Site Administrator</option>
                    <option value="Compliance Officer">Compliance Officer</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pilot-notes" className="block font-mono text-[10px] uppercase text-[#666666] mb-1">
                    Study Notes
                  </label>
                  <textarea
                    id="pilot-notes"
                    rows={3}
                    value={pilotForm.notes}
                    onChange={(e) => setPilotForm({ ...pilotForm, notes: e.target.value })}
                    className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] px-3 py-2 text-xs text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setPilotOpen(false)}
                    className="px-3 py-2 text-xs text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#005670] hover:bg-[#00A8B5] text-white font-semibold px-4 py-2 rounded-[2px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
                  >
                    Submit request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}