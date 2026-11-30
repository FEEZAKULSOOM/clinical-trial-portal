"use client";

import { useEffect } from "react";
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
  useEffect(() => {
    document.title = "Overview · AURA";
  }, []);

  const scrollToModules = () => {
    const el = document.getElementById("modules-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen -mt-16 bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans selection:bg-[#D96538]/20 selection:text-[#1C1917] overflow-x-hidden">
      <ClinicalBackground />

      {/* Top Protocol Ribbon */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b border-[#E8E0D4] bg-[#F4EFE6] px-3 sm:px-4 py-1.5 text-[10px] font-mono flex items-center justify-between text-[#9E9484]"
      >
        <div className="flex items-center gap-2 truncate">
          <span className="w-2 h-2 rounded-full bg-[#477955] inline-block flex-shrink-0" />
          <span className="truncate">PROTOCOL AURA-2026-ONC • SITE US-MA-001</span>
        </div>
        <div className="hidden md:flex items-center gap-4 flex-shrink-0">
          <span>STUDY AURA-2026-ONC</span>
          <span>SITE US-MA-001</span>
        </div>
      </motion.div>

      {/* Hero Section */}
      <section className="relative px-3 sm:px-6 lg:px-8 pt-8 sm:pt-14 md:pt-18 pb-12 sm:pb-16 max-w-[1400px] mx-auto w-full">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="max-w-3xl space-y-4 sm:space-y-6"
        >
          <motion.div variants={fadeInUp}>
            <span className="inline-flex items-center gap-2 bg-[#D96538]/10 border border-[#D96538]/30 px-2.5 py-1 rounded-[2px] text-[#D96538] text-[10px] sm:text-xs font-mono font-semibold uppercase tracking-wider">
              Study AURA-2026-ONC · Site US-MA-001
            </span>
          </motion.div>

          <motion.h1
            variants={staggerContainer}
            className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight text-[#1C1917] leading-[1.1] break-words"
          >
            <motion.span variants={wordReveal} className="inline-block mr-2 sm:mr-3">
              Clinical Screening
            </motion.span>
            <br />
            <motion.span variants={wordReveal} className="inline-block text-[#D96538] mr-2 sm:mr-3">
              &amp; Cohort
            </motion.span>
            <motion.span variants={wordReveal} className="inline-block">
              Workstation
            </motion.span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="text-xs sm:text-sm md:text-base text-[#786E5E] leading-relaxed max-w-2xl font-normal"
          >
            Workspace for screening study candidates, reviewing investigator dossiers, managing cohort
            quotas and recruitment holds, and inspecting recorded changes for Protocol AURA-2026-ONC.
          </motion.p>

          <motion.div
            variants={fadeInUp}
            className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2.5 sm:gap-3 pt-2"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/login"
                className="bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold px-5 py-3 rounded-[2px] transition-colors flex items-center justify-center gap-2 shadow-sm w-full"
              >
                <span>Sign in</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/screener"
                className="bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] text-xs font-semibold px-5 py-3 rounded-[2px] transition-colors flex items-center justify-center gap-2 w-full"
              >
                <span>Start screening</span>
              </Link>
            </motion.div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={scrollToModules}
              className="bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] text-xs font-semibold px-5 py-3 rounded-[2px] transition-colors flex items-center justify-center gap-2"
            >
              <span>View modules</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#9E9484]" />
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Simulated Telemetry Preview Box */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 sm:mt-12 md:mt-14 bg-white border border-[#E8E0D4] rounded-[2px] p-3.5 sm:p-5 md:p-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 sm:pb-4 border-b border-[#E8E0D4] gap-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#D96538] flex-shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-wider font-mono text-[#1C1917]">
                Telemetry Waveform Preview (Simulated)
              </span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3 text-[10px] sm:text-[11px] font-mono text-[#9E9484]">
              <span>Lead-II ECG</span>
              <span className="text-[#9E9484] font-semibold bg-[#FAF7F2] border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
                Sample preview
              </span>
            </div>
          </div>

          <div className="py-4 sm:py-6 flex items-center justify-center relative overflow-hidden bg-[#FAF7F2] my-3 sm:my-4 rounded-[2px] border border-[#E8E0D4]/60">
            <svg
              viewBox="0 0 1200 120"
              className="w-full h-20 sm:h-28 stroke-[#D96538] fill-none stroke-[2.2]"
              preserveAspectRatio="none"
            >
              <path
                className="animate-ecg"
                d="M 0,60 L 100,60 L 110,40 L 120,80 L 130,15 L 145,105 L 155,50 L 165,60 L 300,60 L 310,40 L 320,80 L 330,15 L 345,105 L 355,50 L 365,60 L 500,60 L 510,40 L 520,80 L 530,15 L 545,105 L 555,50 L 565,60 L 700,60 L 710,40 L 720,80 L 730,15 L 745,105 L 755,50 L 765,60 L 900,60 L 910,40 L 920,80 L 930,15 L 945,105 L 955,50 L 965,60 L 1100,60 L 1110,40 L 1120,80 L 1130,15 L 1145,105 L 1155,50 L 1165,60 L 1200,60"
              />
            </svg>
            <div className="absolute top-2 right-2.5 font-mono text-[9px] sm:text-[10px] text-[#9E9484] bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-[2px] border border-[#E8E0D4]">
              Simulated waveform for display only
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs font-mono pt-1">
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Study</span>
              <span className="font-bold text-[#1C1917] text-xs sm:text-sm">AURA-2026-ONC</span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Site</span>
              <span className="font-bold text-[#1C1917] text-xs sm:text-sm">US-MA-001</span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Screening</span>
              <span className="font-bold text-[#1C1917] text-xs sm:text-sm">2 steps</span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Data Mode</span>
              <span className="font-bold text-[#9E9484] text-xs sm:text-sm">Simulated preview</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Module Gateway Cards */}
      <section
        id="modules-section"
        className="bg-white border-y border-[#E8E0D4] py-10 sm:py-16 md:py-20 px-3 sm:px-6 lg:px-8 scroll-mt-6"
      >
        <div className="max-w-[1400px] mx-auto space-y-6 sm:space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-[10px] font-mono font-bold text-[#D96538] uppercase tracking-wider">
              Study Modules
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#1C1917] mt-1">
              Available Workspaces
            </h2>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            {/* Module 1: Investigator Hub */}
            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/investigator"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                      <Activity className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#9E9484] bg-white border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
                      Sign in required · Investigator
                    </span>
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Investigator Hub
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    Review candidate records, inclusion checks, vitals, and status updates.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>Sign in to review candidates</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            {/* Module 2: Cohorts */}
            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/admin"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                      <Sliders className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#9E9484] bg-white border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
                      Sign in required · Admin
                    </span>
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Cohorts
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    Adjust cohort capacity, freeze or reopen intake, and record reasons for changes.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>Sign in to manage cohorts</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            {/* Module 3: Screening */}
            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/screener"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                      <Users className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#477955] bg-white border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
                      Open intake
                    </span>
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Screening
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    Complete the two-step pre-screening form for candidate details and biomarkers.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>Start screening</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            {/* Module 4: Audit trail */}
            <motion.div variants={fadeInUp} whileHover={{ y: -5, transition: { duration: 0.2 } }}>
              <Link
                href="/audit"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-mono text-[#9E9484] bg-white border border-[#E8E0D4] px-2 py-0.5 rounded-[2px]">
                      Sign in required · Staff
                    </span>
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Audit trail
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    View recorded status and cohort changes, filter entries, and export CSV records.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>Sign in to view audit trail</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Workflow Notes Section */}
      <section className="py-10 sm:py-16 px-3 sm:px-6 lg:px-8 max-w-[1400px] mx-auto w-full">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6"
        >
          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-white border border-[#E8E0D4] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#477955] text-xs font-bold uppercase font-mono">
              <CheckCircle2 className="w-4 h-4" />
              <span>Recorded Changes</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold uppercase text-[#1C1917]">
              Who Changed What and Why
            </h4>
            <p className="text-xs text-[#786E5E] leading-relaxed">
              Status updates, checklist verifications, cohort moves, and withdrawals record the
              operator, timestamp, previous and new values, and stated reason.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-white border border-[#E8E0D4] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#D96538] text-xs font-bold uppercase font-mono">
              <Lock className="w-4 h-4" />
              <span>Cohort Limits</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold uppercase text-[#1C1917]">
              Capacity and Freeze Controls
            </h4>
            <p className="text-xs text-[#786E5E] leading-relaxed">
              Administrators manage cohort quotas and intake freezes so screening checks current
              availability before enrollment moves forward.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-white border border-[#E8E0D4] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#1C1917] text-xs font-bold uppercase font-mono">
              <Users className="w-4 h-4" />
              <span>Role-Based Access</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold uppercase text-[#1C1917]">
              Scoped Staff Workspaces
            </h4>
            <p className="text-xs text-[#786E5E] leading-relaxed">
              Investigators review candidate dossiers, administrators manage cohorts, and auditors
              inspect and export the change log.
            </p>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}