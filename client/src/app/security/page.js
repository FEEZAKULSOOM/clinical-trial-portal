"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, ArrowLeft } from "lucide-react";

const SECURITY_SECTIONS = [
  {
    title: "1. Session & Cookie Protection",
    body: "Authenticated sessions issue signed JWT tokens stored in HTTP-only cookies with an 8-hour expiration window, strict CORS origin checks, and login rate limiting.",
  },
  {
    title: "2. Role-Based Authorization",
    body: "Protected endpoints verify staff roles before allowing mutations. Unauthorized role requests receive HTTP 403 responses and are recorded as access denial events.",
  },
  {
    title: "3. SHA-256 Hash-Chained Audit Log",
    body: "Every audit entry links to the prior record via prevHash and computes a SHA-256 hashDigest across timestamp, role, action, target ID, values, and reason.",
  },
  {
    title: "4. Chain Integrity Verification",
    body: "Compliance Officers can run on-demand chain verification via /api/audit/verify to confirm zero broken links or altered records across the audit trail.",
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

export default function SecurityPage() {
  useEffect(() => {
    document.title = "Security · AURA Clinical Intelligence";
    const desc =
      "Security controls, role-based access enforcement, and SHA-256 hash-chained audit verification for AURA-2026-ONC.";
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
      <div className="max-w-4xl mx-auto space-y-5">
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
              <Lock className="w-4 h-4 sm:w-5 sm:h-5 text-[#D96538] shrink-0" />
              <span>Security &amp; Audit Controls</span>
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
          {SECURITY_SECTIONS.map((section) => (
            <motion.section
              key={section.title}
              variants={fadeInUp}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-white border border-[#E7E5E4] hover:border-[#D96538] rounded-[2px] p-4 sm:p-5 space-y-2 transition-colors"
            >
              <h2 className="text-xs font-bold uppercase tracking-wider font-mono text-[#1C1917]">
                {section.title}
              </h2>
              <p className="text-xs text-[#57534E] leading-relaxed">{section.body}</p>
            </motion.section>
          ))}
        </motion.div>
      </div>
    </div>
  );
}