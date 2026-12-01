"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";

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
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isPilotRequest, setIsPilotRequest] = useState(false);
  const [form, setForm] = useState({
    institution: "",
    email: "",
    role: "Principal Investigator",
    message: "",
  });

  useEffect(() => {
    document.title = "Contact · AURA Clinical Intelligence";
    const desc =
      "Contact AURA Clinical Intelligence for site coordination, pilot inquiries, and study support on Protocol AURA-2026-ONC.";
    let metaTag = document.querySelector('meta[name="description"]');
    if (!metaTag) {
      metaTag = document.createElement("meta");
      metaTag.setAttribute("name", "description");
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute("content", desc);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("subject") === "pilot") {
        setIsPilotRequest(true);
        setForm((prev) => ({
          ...prev,
          message:
            prev.message ||
            "Pilot inquiry for Protocol AURA-2026-ONC at our clinical site.",
        }));
      }
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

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
              {isPilotRequest
                ? "Pilot Inquiry · Protocol AURA-2026-ONC · Site US-MA-001"
                : "Protocol AURA-2026-ONC · Site US-MA-001"}
            </span>
            <h1 className="text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-[#1C1917] mt-1 flex items-center gap-2">
              <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-[#D96538] shrink-0" />
              <span>
                {isPilotRequest
                  ? "Request a Pilot · Site Coordination"
                  : "Site Coordination & Pilot Inquiries"}
              </span>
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
          className="grid grid-cols-1 md:grid-cols-12 gap-4"
        >
          <motion.aside
            variants={fadeInUp}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="md:col-span-5 bg-white border border-[#E7E5E4] hover:border-[#D96538] rounded-[2px] p-4 sm:p-5 space-y-3 text-xs transition-colors"
          >
            <h2 className="font-bold uppercase tracking-wider font-mono text-[#1C1917]">
              Study Site Details
            </h2>
            <div className="space-y-2 text-[#57534E] font-mono text-[11px]">
              <div>
                <span className="text-[#1C1917] font-semibold block">Study Protocol</span>
                AURA-2026-ONC (Oncology Screening)
              </div>
              <div>
                <span className="text-[#1C1917] font-semibold block">Primary Site ID</span>
                US-MA-001
              </div>
              <div>
                <span className="text-[#1C1917] font-semibold block">Supported Roles</span>
                Principal Investigator · Site Administrator · Compliance Officer
              </div>
            </div>
          </motion.aside>

          <motion.div
            variants={fadeInUp}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="md:col-span-7 bg-white border border-[#E7E5E4] hover:border-[#D96538] rounded-[2px] p-4 sm:p-5 transition-colors"
          >
            {submitted ? (
              <div className="space-y-4 text-xs">
                <div className="p-3.5 bg-[#FAF7F2] border border-[#E7E5E4] text-[#1C1917] rounded-[2px] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#D96538] shrink-0 mt-0.5" />
                  <span>
                    Inquiry recorded for <strong>{form.institution || "your site"}</strong> (
                    {form.role}).
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      institution: "",
                      email: "",
                      role: "Principal Investigator",
                      message: "",
                    });
                  }}
                  className="bg-[#1C1917] hover:bg-[#D96538] text-white font-semibold px-4 py-2 rounded-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3 text-xs">
                <div>
                  <label
                    htmlFor="contact-institution"
                    className="block font-mono text-[10px] uppercase text-[#57534E] mb-1"
                  >
                    Institution or Site Name (required)
                  </label>
                  <input
                    id="contact-institution"
                    type="text"
                    required
                    value={form.institution}
                    onChange={(e) => setForm({ ...form, institution: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] px-3 py-2 text-xs text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[10px] uppercase text-[#57534E] mb-1"
                    >
                      Work Email (required)
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] px-3 py-2 text-xs text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-role"
                      className="block font-mono text-[10px] uppercase text-[#57534E] mb-1"
                    >
                      Role Focus
                    </label>
                    <select
                      id="contact-role"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="w-full bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] px-3 py-2 text-xs text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                    >
                      <option value="Principal Investigator">Principal Investigator</option>
                      <option value="Site Administrator">Site Administrator</option>
                      <option value="Compliance Officer">Compliance Officer</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-[10px] uppercase text-[#57534E] mb-1"
                  >
                    Message (required)
                  </label>
                  <textarea
                    id="contact-message"
                    rows={3}
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] px-3 py-2 text-xs text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    className="bg-[#1C1917] hover:bg-[#D96538] text-white font-semibold px-4 py-2 rounded-[2px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                  >
                    Submit inquiry
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}