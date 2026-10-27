"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import ClinicalBackground from "@/components/ClinicalBackground";
import { 
  Activity, 
  ShieldCheck, 
  Users, 
  Sliders, 
  ArrowRight, 
  Database, 
  Lock, 
  CheckCircle2, 
  ChevronRight,
  ChevronDown
} from "lucide-react";

// Animation Variants
const fadeInUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } 
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.05
    }
  }
};

const wordReveal = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
  }
};

export default function HomePage() {
  const scrollToModules = () => {
    const el = document.getElementById("modules-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col font-sans selection:bg-[#D96538]/20 selection:text-[#1C1917] overflow-x-hidden">
       <ClinicalBackground />
      {/* Top Clinical Status Ribbon */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b border-[#E8E0D4] bg-[#F4EFE6] px-3 sm:px-4 py-1.5 text-[10px] font-mono flex items-center justify-between text-[#9E9484]"
      >
        <div className="flex items-center gap-2 truncate">
          <span className="w-2 h-2 rounded-full bg-[#477955] inline-block animate-pulse flex-shrink-0" />
          <span className="truncate">PRODUCTION CTMS GATEWAY • PROTOCOL AURA-2026-ONC</span>
        </div>
        <div className="hidden md:flex items-center gap-4 flex-shrink-0">
          <span>ICH-GCP E6(R2)</span>
          <span>FDA 21 CFR PART 11</span>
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
          {/* Badge */}
          <motion.div variants={fadeInUp}>
            <span className="inline-flex items-center gap-2 bg-[#D96538]/10 border border-[#D96538]/30 px-2.5 py-1 rounded-[2px] text-[#D96538] text-[10px] sm:text-xs font-mono font-semibold uppercase tracking-wider">
              Clinical Trial Management System
            </span>
          </motion.div>

          {/* Animated Heading */}
          <motion.h1 
            variants={staggerContainer}
            className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold uppercase tracking-tight text-[#1C1917] leading-[1.1] break-words"
          >
            <motion.span variants={wordReveal} className="inline-block mr-2 sm:mr-3">Next–Generation</motion.span>
            <br />
            <motion.span variants={wordReveal} className="inline-block text-[#D96538] mr-2 sm:mr-3">Trial Intelligence</motion.span>
            <motion.span variants={wordReveal} className="inline-block mr-2 sm:mr-3">&amp;</motion.span>
            <motion.span variants={wordReveal} className="inline-block">Governance</motion.span>
          </motion.h1>

          {/* Subheading */}
          <motion.p 
            variants={fadeInUp}
            className="text-xs sm:text-sm md:text-base text-[#786E5E] leading-relaxed max-w-2xl font-normal"
          >
            A standalone oncology research platform orchestrating continuous biometric telemetry, 
            immutable regulatory audit trails, and automated cohort capacity gates under strict 
            FDA 21 CFR Part 11 and ICH-GCP specifications.
          </motion.p>

          {/* Actions */}
          <motion.div 
            variants={fadeInUp}
            className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2.5 sm:gap-3 pt-2"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                href="/investigator"
                className="bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold px-5 py-3 rounded-[2px] transition-colors flex items-center justify-center gap-2 shadow-sm w-full"
              >
                <span>Launch Investigator Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={scrollToModules}
              className="bg-white hover:bg-[#FAF7F2] text-[#1C1917] border border-[#E8E0D4] text-xs font-semibold px-5 py-3 rounded-[2px] transition-colors flex items-center justify-center gap-2"
            >
              <span>Explore Platform Modules</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#9E9484]" />
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Real-time Telemetry Monitor Box (Animated Entrance on View) */}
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
                Continuous Telemetry Pipeline (250Hz Stream)
              </span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3 text-[10px] sm:text-[11px] font-mono text-[#9E9484]">
              <span>Lead-II ECG</span>
              <span className="text-[#477955] font-semibold bg-[#477955]/10 px-2 py-0.5 rounded-[2px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#477955] animate-ping" />
                Active Ingest
              </span>
            </div>
          </div>

          {/* Animated SVG Stream */}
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
              Atlas Telemetry Ingestion
            </div>
          </div>

          {/* Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs font-mono pt-1">
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Assigned Protocol</span>
              <span className="font-bold text-[#1C1917] text-xs sm:text-sm">AURA-2026-ONC</span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Target Indication</span>
              <span className="font-bold text-[#1C1917] text-xs sm:text-sm">Solid Tumors</span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Cryptographic Node</span>
              <span className="font-bold text-[#1C1917] text-xs sm:text-sm">SHA-256 Ledger</span>
            </div>
            <div className="p-2 sm:p-0">
              <span className="text-[#9E9484] text-[9px] sm:text-[10px] uppercase block">Intake Gateway</span>
              <span className="font-bold text-[#477955] text-xs sm:text-sm">Enforced (2-Step)</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Module Gateway Cards (Staggered Scroll Entrance) */}
      <section id="modules-section" className="bg-white border-y border-[#E8E0D4] py-10 sm:py-16 md:py-20 px-3 sm:px-6 lg:px-8 scroll-mt-6">
        <div className="max-w-[1400px] mx-auto space-y-6 sm:space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <span className="text-[10px] font-mono font-bold text-[#D96538] uppercase tracking-wider">
              Core Platform Architecture
            </span>
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold uppercase tracking-tight text-[#1C1917] mt-1">
              Interactive Operational Modules
            </h2>
          </motion.div>

          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5"
          >
            {/* Module 1 */}
            <motion.div 
              variants={fadeInUp} 
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link 
                href="/investigator"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                    <Activity className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Investigator Hub
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    Real-time candidate monitoring, protocol inclusion evaluations, vital signs tracking, and print-ready dossier generation.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>View Dashboard</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            {/* Module 2 */}
            <motion.div 
              variants={fadeInUp} 
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link 
                href="/admin"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Cohort Governance
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    Principal investigator capacity controls, site-wide recruitment freezes, cohort quotas, and electronic justification signing.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>Manage Cohorts</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            {/* Module 3 */}
            <motion.div 
              variants={fadeInUp} 
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link 
                href="/screener"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                    <Users className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Eligibility Screener
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    Two-stage pre-qualification intake validating age, EGFR/HbA1c biomarkers, with real-time rejection of frozen cohort allocations.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>Screen Subject</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>

            {/* Module 4 */}
            <motion.div 
              variants={fadeInUp} 
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
            >
              <Link 
                href="/audit"
                className="group p-4 sm:p-5 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] flex flex-col justify-between hover:border-[#D96538] hover:shadow-md transition-all h-full"
              >
                <div className="space-y-3">
                  <div className="w-9 h-9 bg-white border border-[#E8E0D4] text-[#D96538] flex items-center justify-center rounded-[2px]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold uppercase tracking-tight text-[#1C1917] group-hover:text-[#D96538] transition-colors">
                    Compliance Ledger
                  </h3>
                  <p className="text-xs text-[#786E5E] leading-relaxed">
                    FDA 21 CFR Part 11 compliant audit trail maintaining immutable SHA-256 genesis hashes with one-click regulatory CSV export.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#E8E0D4] flex items-center justify-between text-xs font-semibold text-[#1C1917] mt-5">
                  <span>Inspect Ledger</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Compliance Guarantees Section */}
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
              <span>FDA 21 CFR Part 11</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold uppercase text-[#1C1917]">Immutable Electronic Records</h4>
            <p className="text-xs text-[#786E5E] leading-relaxed">
              Every status mutation, cohort lock, or dossier reassignment is cryptographically stamped with operator identity, rationale, and a sequential hash.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-white border border-[#E8E0D4] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#D96538] text-xs font-bold uppercase font-mono">
              <Lock className="w-4 h-4" />
              <span>Intake Gate Enforcement</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold uppercase text-[#1C1917]">Prevent Oversubscription</h4>
            <p className="text-xs text-[#786E5E] leading-relaxed">
              Database-backed site and cohort freeze flags lock recruitment instantly across both UI screener forms and API endpoints.
            </p>
          </motion.div>

          <motion.div variants={fadeInUp} className="p-4 sm:p-5 bg-white border border-[#E8E0D4] rounded-[2px] space-y-2">
            <div className="flex items-center gap-2 text-[#1C1917] text-xs font-bold uppercase font-mono">
              <Database className="w-4 h-4" />
              <span>Cloud Telemetry Tier</span>
            </div>
            <h4 className="text-xs sm:text-sm font-bold uppercase text-[#1C1917]">MongoDB Atlas Persistence</h4>
            <p className="text-xs text-[#786E5E] leading-relaxed">
              Decoupled microservice architecture delivering persistent synchronization across trial operations, research dashboards, and audit logs.
            </p>
          </motion.div>
        </motion.div>
      </section>
    </div>
  );
}