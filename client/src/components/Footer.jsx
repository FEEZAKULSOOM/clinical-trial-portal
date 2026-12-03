"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { auraFetch } from "@/lib/api";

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

const APP_TRUST_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
  { label: "Security", href: "/security" },
  { label: "Contact", href: "/contact" },
];

export default function Footer({ variant, activeRole }) {
  const pathname = usePathname() || "/";
  const [currentYear, setCurrentYear] = useState(2026);
  const [sessionUser, setSessionUser] = useState(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    let active = true;
    auraFetch("/auth/me")
      .then((res) => {
        if (!active) return;
        if (res?.success && res?.user) {
          setSessionUser(res.user);
        } else {
          setSessionUser(null);
        }
      })
      .catch(() => {
        if (active) setSessionUser(null);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const currentUser = sessionUser || activeRole || null;
  const upperRole = String(currentUser?.role || currentUser?.badge || "").toUpperCase();
  const isAdmin = Boolean(currentUser?.isAdmin) || upperRole.includes("ADMIN");
  const isInvestigator = upperRole.includes("INVESTIGATOR") || upperRole.includes("DOCTOR");
  const isAuditor = upperRole.includes("AUDIT") || upperRole.includes("COMPLIANCE");

  const workspaceLinks = [];
  if (isInvestigator) {
    workspaceLinks.push({ label: "Investigator Hub", href: "/investigator" });
  }
  if (isAdmin) {
    workspaceLinks.push({ label: "Cohorts", href: "/admin" });
  }
  if (isInvestigator || isAdmin) {
    workspaceLinks.push({ label: "Screening", href: "/screener" });
  }
  if (isAuditor) {
    workspaceLinks.push({ label: "Audit trail", href: "/audit" });
  }

  const isPublicMode =
    variant === "public" ? true : variant === "app" ? false : PUBLIC_PATHS.includes(pathname);

  const linkFocusClass =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]";

  if (isPublicMode) {
    return (
      <footer className="w-full bg-[#F4F9FA] border-t border-[#CBD5E1] text-[#0F2942] print:hidden">
        <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-10 pb-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 pb-8">
            <div className="space-y-2.5">
              <h2 className="text-[13px] font-semibold text-[#0F2942]">
                Product
              </h2>
              <ul className="space-y-2 text-[13px] text-[#666666]">
                {PRODUCT_LINKS.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className={`hover:text-[#005670] transition-colors inline-block py-0.5 ${linkFocusClass}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2.5">
              <h2 className="text-[13px] font-semibold text-[#0F2942]">
                Company
              </h2>
              <ul className="space-y-2 text-[13px] text-[#666666]">
                {COMPANY_LINKS.map((item) => {
                  const isActive = pathname === item.href.split("?")[0];
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={`hover:text-[#005670] transition-colors inline-block py-0.5 ${
                          isActive ? "text-[#0F2942] font-semibold" : ""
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
              <h2 className="text-[13px] font-semibold text-[#0F2942]">
                Legal
              </h2>
              <ul className="space-y-2 text-[13px] text-[#666666]">
                {LEGAL_LINKS.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className={`hover:text-[#005670] transition-colors inline-block py-0.5 ${
                          isActive ? "text-[#0F2942] font-semibold" : ""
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

          <div className="border-t border-[#CBD5E1] pt-4 text-[13px] text-[#666666]">
            © {currentYear} AURA Clinical Intelligence · Protocol AURA-2026-ONC · Prototype with demo data
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="w-full bg-[#F4F9FA] border-t border-[#CBD5E1] text-[#0F2942] print:hidden">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 text-[13px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href="/"
              className={`font-bold tracking-tight text-[#0F2942] hover:text-[#005670] transition-colors ${linkFocusClass}`}
            >
              AURA
            </Link>
            {workspaceLinks.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hover:text-[#005670] transition-colors ${
                    isActive ? "text-[#0F2942] font-semibold" : "text-[#666666]"
                  } ${linkFocusClass}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[#666666]">
            {APP_TRUST_LINKS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hover:text-[#005670] transition-colors ${
                    isActive ? "text-[#0F2942] font-semibold" : ""
                  } ${linkFocusClass}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#CBD5E1] mt-4 pt-3 text-[13px] text-[#666666]">
          © {currentYear} AURA Clinical Intelligence · Protocol AURA-2026-ONC · Prototype with demo data
        </div>
      </div>
    </footer>
  );
}