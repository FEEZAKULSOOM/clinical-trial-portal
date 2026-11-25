"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ShieldCheck, Activity, Database, FileText } from "lucide-react";

export default function Footer() {
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full bg-[#FAF7F2] border-t border-[#E8E0D4] text-[#1C1917] print:hidden">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 text-xs">
          {/* Column 1: System Identity */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <Link href="/" className="flex items-center gap-2 hover:opacity-90 transition-opacity">
                <span className="w-6 h-6 bg-[#D96538] text-white flex items-center justify-center font-bold text-xs rounded-[2px]">
                  A
                </span>
                <span className="font-bold tracking-tight text-sm text-[#1C1917]">
                  AURA CTMS
                </span>
              </Link>
            </div>
            <p className="text-[#9E9484] text-[11px] leading-relaxed">
              Phase II Clinical Trial Management System & Telemetry Platform. Protocol AURA-2026-ONC.
            </p>
            <div className="flex items-center gap-2 pt-1 font-mono text-[10px] text-[#477955]">
              <span className="w-2 h-2 rounded-full bg-[#477955] animate-pulse" />
              <span>All Systems Operational (US-MA-001)</span>
            </div>
          </div>

          {/* Column 2: Navigation Pathways */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#9E9484]">
              Portal Modules
            </h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <Link href="/" className="hover:text-[#D96538] transition-colors">
                  Investigator Hub & Telemetry
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-[#D96538] transition-colors">
                  Trial Operations & Cohort Governance
                </Link>
              </li>
              <li>
                <Link href="/screener" className="hover:text-[#D96538] transition-colors">
                  Candidate Pre-Qualification Screener
                </Link>
              </li>
              <li>
                <Link href="/audit" className="hover:text-[#D96538] transition-colors">
                  21 CFR Part 11 Regulatory Ledger
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Regulatory Compliance */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#9E9484]">
              Compliance & Governance
            </h4>
            <ul className="space-y-1.5 text-[11px] font-mono text-[#9E9484]">
              <li className="flex items-center gap-1.5 text-[#1C1917]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#477955]" />
                <span>21 CFR Part 11 Architecture</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-[#D96538]" />
                <span>ICH-GCP E6(R2) Aligned</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-[#9E9484]" />
                <span>SHA-256 Ledger Integrity</span>
              </li>
              <li className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#9E9484]" />
                <span>HIPAA / GDPR Data Custody</span>
              </li>
            </ul>
          </div>

          {/* Column 4: Institutional Attestation */}
          <div className="space-y-2.5">
            <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#9E9484]">
              Institutional Site
            </h4>
            <div className="p-3 bg-white border border-[#E8E0D4] rounded-[2px] space-y-1 font-mono text-[10px]">
              <div className="text-[#1C1917] font-semibold">Dana-Farber Oncology Network</div>
              <div className="text-[#9E9484]">Site Node: US-MA-001 (Boston, MA)</div>
              <div className="text-[#9E9484]">Lead PI: Dr. Sarah Lin, MD</div>
              <div className="text-[#9E9484] pt-1 border-t border-[#E8E0D4] mt-1">
                Protocol: <strong className="text-[#1C1917]">AURA-2026-ONC</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Attribution */}
        <div className="pt-6 border-t border-[#E8E0D4] flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] text-[#9E9484]">
          <div className="flex flex-wrap items-center gap-2">
            <span>© {currentYear} AURA Clinical Intelligence Systems. All rights reserved.</span>
            <span className="hidden sm:inline">•</span>
            <span>Restricted Access: Authorized Clinical Investigators Only.</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono bg-[#E8E0D4]/50 px-2 py-0.5 rounded-[2px] text-[#1C1917]">
              v1.0.4-prod
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}