"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const ROUTE_TITLES = {
  "/": "Overview · AURA",
  "/login": "Sign in · AURA",
  "/screener": "Screening · AURA",
  "/investigator": "Investigator · AURA",
  "/admin": "Cohorts · AURA",
  "/audit": "Audit · AURA",
  "/contact": "Contact · AURA",
  "/security": "Security · AURA",
  "/about": "About · AURA",
  "/privacy": "Privacy · AURA",
  "/terms": "Terms · AURA",
};

export default function TitleSync() {
  const pathname = usePathname();

  useEffect(() => {
    const title = ROUTE_TITLES[pathname];
    if (!title || typeof document === "undefined") return;

    document.title = title;
    const raf1 = requestAnimationFrame(() => {
      document.title = title;
    });
    const timer = setTimeout(() => {
      document.title = title;
    }, 50);

    return () => {
      cancelAnimationFrame(raf1);
      clearTimeout(timer);
    };
  }, [pathname]);

  return null;
}