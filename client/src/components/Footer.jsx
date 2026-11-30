"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function Footer() {
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full bg-[#FAF7F2] border-t border-[#E8E0D4] text-[#1C1917] print:hidden">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="font-bold tracking-tight text-[#1C1917] hover:text-[#D96538] transition-colors"
            >
              AURA
            </Link>
            <Link
              href="/investigator"
              className="text-[#9E9484] hover:text-[#1C1917] transition-colors"
            >
              Investigator Hub
            </Link>
            <Link
              href="/admin"
              className="text-[#9E9484] hover:text-[#1C1917] transition-colors"
            >
              Cohorts
            </Link>
            <Link
              href="/screener"
              className="text-[#9E9484] hover:text-[#1C1917] transition-colors"
            >
              Screening
            </Link>
            <Link
              href="/audit"
              className="text-[#9E9484] hover:text-[#1C1917] transition-colors"
            >
              Audit trail
            </Link>
          </div>

          <div className="text-[11px] text-[#9E9484]">
            <span>© {currentYear} AURA · Protocol AURA-2026-ONC</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
