"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const PUBLIC_PATHS = ["/", "/about", "/contact", "/security", "/privacy", "/terms", "/login"];

const PRODUCT_LINKS = [
  { label: "Platform", href: "/#platform" },
  { label: "Screening demo", href: "/screener" },
  { label: "Roadmap", href: "/about#roadmap" },
];

const COMPANY_LINKS = [
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Request a pilot", href: "/contact?subject=pilot" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Use", href: "/terms" },
  { label: "Security", href: "/security" },
];

const WORKSPACE_LINKS = [
  { label: "Investigator Hub", href: "/investigator" },
  { label: "Cohorts", href: "/admin" },
  { label: "Screening", href: "/screener" },
  { label: "Audit trail", href: "/audit" },
];

const APP_TRUST_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Security", href: "/security" },
  { label: "Contact", href: "/contact" },
];

export default function Footer({ variant }) {
  const pathname = usePathname() || "/";
  const [currentYear, setCurrentYear] = useState(2026);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const isPublicMode =
    variant === "public" ? true : variant === "app" ? false : PUBLIC_PATHS.includes(pathname);

  const linkFocusClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]";

  if (isPublicMode) {
    return (
      <footer className="w-full bg-[#FAF7F2] border-t border-[#E7E5E4] text-[#1C1917] print:hidden">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 pb-8">
            <div className="space-y-2.5">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#1C1917]">
                Product
              </h2>
              <ul className="space-y-2 text-[13px] text-[#57534E]">
                {PRODUCT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`hover:text-[#D96538] transition-colors inline-block py-0.5 ${linkFocusClass}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#1C1917]">
                Company
              </h2>
              <ul className="space-y-2 text-[13px] text-[#57534E]">
                {COMPANY_LINKS.map((item) => {
                  const isActive = pathname === item.href.split("?")[0];
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={`hover:text-[#D96538] transition-colors inline-block py-0.5 ${
                          isActive ? "text-[#1C1917] font-semibold" : ""
                        } ${linkFocusClass}`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-[13px] font-bold uppercase tracking-wider text-[#1C1917]">
                Legal
              </h2>
              <ul className="space-y-2 text-[13px] text-[#57534E]">
                {LEGAL_LINKS.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={`hover:text-[#D96538] transition-colors inline-block py-0.5 ${
                          isActive ? "text-[#1C1917] font-semibold" : ""
                        } ${linkFocusClass}`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="border-t border-[#E7E5E4] pt-4 text-[13px] text-[#57534E]">
            © {currentYear} AURA Clinical Intelligence · Protocol AURA-2026-ONC · Prototype with demo data
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-[#FAF7F2] border-t border-[#E7E5E4] text-[#1C1917] print:hidden">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 text-[13px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href="/"
              className={`font-bold tracking-tight text-[#1C1917] hover:text-[#D96538] transition-colors ${linkFocusClass}`}
            >
              AURA
            </Link>
            {WORKSPACE_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hover:text-[#D96538] transition-colors ${
                    isActive ? "text-[#1C1917] font-semibold" : "text-[#57534E]"
                  } ${linkFocusClass}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#57534E]">
            {APP_TRUST_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hover:text-[#D96538] transition-colors ${
                    isActive ? "text-[#1C1917] font-semibold" : ""
                  } ${linkFocusClass}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#E7E5E4] mt-4 pt-3 text-[13px] text-[#57534E]">
          © {currentYear} AURA Clinical Intelligence · Protocol AURA-2026-ONC · Prototype with demo data
        </div>
      </div>
    </footer>
  );
}