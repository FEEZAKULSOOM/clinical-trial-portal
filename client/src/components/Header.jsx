"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Bell,
  Settings,
  ChevronDown,
  Shield,
  Stethoscope,
  X,
  AlertTriangle,
  CheckCircle2,
  Radio,
  Save,
  Lock,
  Menu,
  Activity,
  Layers,
  FileSpreadsheet,
  PlusCircle,
  LogOut,
  LogIn,
} from "lucide-react";
import { auraFetch } from "@/lib/api";

const PUBLIC_NAV_LINKS = [
  { label: "Platform", href: "/#platform", matchPath: "/" },
  { label: "About", href: "/about", matchPath: "/about" },
  { label: "Security", href: "/security", matchPath: "/security" },
  { label: "Contact", href: "/contact", matchPath: "/contact" },
];

export default function Header({ searchQuery, setSearchQuery, activeRole, setActiveRole }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [serverSession, setServerSession] = useState(null);

  const [siteSettings, setSiteSettings] = useState({
    siteId: "US-MA-001",
    telemetryRate: "250Hz",
    enforce21CFR11: true,
    alertThreshold: "High Only",
  });

  const [notifications, setNotifications] = useState([]);

  const loginHref =
    pathname && pathname !== "/login"
      ? `/login?next=${encodeURIComponent(pathname)}`
      : "/login";

  const syncSystemData = async (authenticated) => {
    try {
      const requests = [auraFetch("/config").catch(() => null)];
      if (authenticated) {
        requests.unshift(auraFetch("/alerts").catch(() => null));
      }

      const results = await Promise.all(requests);
      const alertsRes = authenticated ? results[0] : null;
      const configRes = authenticated ? results[1] : results[0];

      if (alertsRes?.data) {
        setNotifications(alertsRes.data);
      }
      if (configRes?.data) {
        setSiteSettings(configRes.data);
      }
    } catch (err) {
      console.warn("[AURA-HEADER] Live sync fallback warning:", err.message);
    }
  };

  useEffect(() => {
    setMounted(true);
    setMobileMenuOpen(false);
    setRoleMenuOpen(false);
    setNotificationsOpen(false);
    setSettingsOpen(false);

    const hydrateHeader = async () => {
      let authedUser = null;
      try {
        const meRes = await auraFetch("/auth/me");
        if (meRes?.success && meRes?.user) {
          const normalizedRole = String(meRes.user.role || "").toUpperCase();
          authedUser = {
            id: meRes.user.id || meRes.user._id,
            name:
              normalizedRole === "ADMIN"
                ? "Site Administrator"
                : normalizedRole === "INVESTIGATOR"
                ? "Principal Investigator"
                : "Compliance Officer",
            email: meRes.user.email,
            role: meRes.user.role,
            title:
              normalizedRole === "ADMIN"
                ? "Site Administrator"
                : normalizedRole === "INVESTIGATOR"
                ? "Principal Investigator"
                : "Compliance Officer",
            badge:
              normalizedRole === "ADMIN"
                ? "Admin"
                : normalizedRole === "INVESTIGATOR"
                ? "Investigator"
                : "Compliance Officer",
            isAdmin: normalizedRole === "ADMIN",
            siteId: meRes.user.siteId || "US-MA-001",
          };
          setServerSession(authedUser);
          if (setActiveRole) setActiveRole(authedUser);
        } else {
          setServerSession(null);
          if (setActiveRole) setActiveRole(null);
        }
      } catch {
        setServerSession(null);
        if (setActiveRole) setActiveRole(null);
      }

      await syncSystemData(Boolean(authedUser));
    };

    hydrateHeader();
  }, [pathname]);

  const currentUser = serverSession || activeRole || null;
  const isAuthenticated = Boolean(currentUser);

  const normalizedRole = String(currentUser?.role || currentUser?.badge || "").toUpperCase();
  const isAdmin = Boolean(currentUser?.isAdmin) || normalizedRole.includes("ADMIN");
  const isDoctor = normalizedRole.includes("INVESTIGATOR") || normalizedRole.includes("DOCTOR");
  const isAuditor = normalizedRole.includes("AUDIT") || normalizedRole.includes("COMPLIANCE");

  const roleDisplayName = isAdmin
    ? "Site Administrator"
    : isDoctor
    ? "Principal Investigator"
    : isAuditor
    ? "Compliance Officer"
    : "Staff";

  const resolvedRoleCode =
    currentUser?.role || (isAdmin ? "ADMIN" : isDoctor ? "INVESTIGATOR" : "AUDITOR");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = async () => {
    try {
      await auraFetch("/auth/logout", { method: "POST" }).catch(() => null);
    } catch (e) {
      console.warn("Logout error:", e);
    }
    setServerSession(null);
    if (setActiveRole) setActiveRole(null);
    setRoleMenuOpen(false);
    setProfileModalOpen(false);
    window.location.href = "/";
  };

  const markAllRead = async () => {
    try {
      await auraFetch("/alerts/mark-all-read", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error("[AURA-HEADER] Failed to mark alerts as read:", err.message);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await auraFetch("/config", {
        method: "PUT",
        body: JSON.stringify(siteSettings),
      });
      if (res.success) {
        setSiteSettings(res.data);
        setSettingsOpen(false);
      }
    } catch (err) {
      console.error("[AURA-HEADER] Error persisting config:", err.message);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#FAF7F2] border-b border-[#E7E5E4] text-[#1C1917] px-4 md:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-2">
          {/* Left: Brand & Navigation */}
          <div className="flex items-center gap-3 sm:gap-4 md:gap-6 min-w-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setNotificationsOpen(false);
                setSettingsOpen(false);
                setRoleMenuOpen(false);
              }}
              className="md:hidden p-1.5 text-[#1C1917] hover:bg-[#FFFFFF] border border-[#E7E5E4] rounded-[2px] transition-colors flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <Link
              href="/"
              className="flex items-center gap-2.5 hover:opacity-90 transition-opacity cursor-pointer flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
            >
              <span className="w-7 h-7 bg-[#D96538] text-white flex items-center justify-center font-bold text-xs rounded-[2px]">
                A
              </span>
              <div className="flex flex-col">
                <span className="font-bold tracking-tight text-sm text-[#1C1917] leading-none">
                  AURA
                </span>
                <span className="text-[9px] font-mono text-[#57534E] uppercase tracking-wider mt-0.5 hidden sm:block">
                  AURA-2026-ONC · {siteSettings.siteId || "US-MA-001"}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav
              aria-label="Primary Navigation"
              className="hidden md:flex items-center gap-2 text-[13px] font-medium text-[#57534E] ml-2 flex-wrap"
            >
              {mounted && isAuthenticated ? (
                <>
                  {isDoctor && (
                    <Link
                      href="/investigator"
                      className={`transition-colors py-1 px-2 flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px] ${
                        pathname === "/investigator"
                          ? "text-[#1C1917] font-bold border-b-2 border-[#D96538]"
                          : "text-[#57534E] hover:text-[#D96538]"
                      }`}
                    >
                      <Stethoscope className="w-3.5 h-3.5 text-[#D96538]" />
                      <span>Investigator Hub</span>
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      href="/admin"
                      className={`transition-colors py-1 px-2 flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px] ${
                        pathname === "/admin"
                          ? "text-[#1C1917] font-bold border-b-2 border-[#D96538]"
                          : "text-[#57534E] hover:text-[#D96538]"
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5 text-[#D96538]" />
                      <span>Cohorts</span>
                    </Link>
                  )}

                  {(isAuditor || isAdmin) && (
                    <Link
                      href="/audit"
                      className={`transition-colors py-1 px-2.5 rounded-[2px] border flex items-center gap-1.5 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] ${
                        pathname === "/audit"
                          ? "border-[#D96538] text-[#D96538] bg-[#FFFFFF] font-bold"
                          : "border-[#E7E5E4] text-[#1C1917] bg-[#FFFFFF] hover:text-[#D96538]"
                      }`}
                    >
                      <Shield className="w-3.5 h-3.5 text-[#D96538]" />
                      <span>Audit trail</span>
                    </Link>
                  )}

                  {(isDoctor || isAdmin) && (
                    <Link
                      href="/screener"
                      className={`transition-colors px-2.5 py-1 rounded-[2px] border whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] ${
                        pathname === "/screener"
                          ? "border-[#D96538] text-white bg-[#D96538] font-semibold"
                          : "border-[#D96538] text-[#D96538] font-semibold hover:bg-[#D96538] hover:text-white"
                      }`}
                    >
                      Screening
                    </Link>
                  )}
                </>
              ) : (
                PUBLIC_NAV_LINKS.map((item) => {
                  const isActive = pathname === item.matchPath && item.matchPath !== "/";
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      className={`transition-colors py-1 px-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px] ${
                        isActive
                          ? "text-[#1C1917] font-bold border-b-2 border-[#D96538]"
                          : "text-[#57534E] hover:text-[#D96538]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })
              )}
            </nav>
          </div>

          {/* Center Desktop Search (Authenticated Only) */}
          {mounted && isAuthenticated && typeof setSearchQuery === "function" && (
            <div className="flex-1 max-w-xs md:max-w-md mx-3 md:mx-6 relative hidden lg:block">
              <label htmlFor="header-candidate-search" className="sr-only">
                Search candidates or IDs
              </label>
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#57534E]" />
              <input
                id="header-candidate-search"
                type="text"
                placeholder="Search candidates or IDs..."
                value={searchQuery || ""}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#FFFFFF] border border-[#E7E5E4] rounded-[2px] pl-9 pr-4 py-1.5 text-xs text-[#1C1917] placeholder-[#57534E] focus:outline-none focus:ring-2 focus:ring-[#D96538] transition-colors"
              />
            </div>
          )}

          {/* Right Tools & Account Session */}
          <div className="flex items-center gap-2 md:gap-3 relative flex-shrink-0">
            {mounted && isAuthenticated ? (
              <>
                <Link
                  href="/security"
                  className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider border border-[#E7E5E4] bg-[#FFFFFF] text-[#57534E] hover:text-[#D96538] hover:border-[#D96538] rounded-[2px] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                >
                  DEMO DATA
                </Link>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotificationsOpen(!notificationsOpen);
                      setSettingsOpen(false);
                      setRoleMenuOpen(false);
                    }}
                    className="text-[#57534E] hover:text-[#D96538] transition-colors p-1.5 relative rounded-[2px] hover:bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                    title="Alerts"
                    aria-label="Alerts"
                  >
                    <Bell className="w-4 h-4" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-[#D96538] rounded-full ring-2 ring-[#FAF7F2]" />
                    )}
                  </button>

                  {notificationsOpen && (
                    <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto mt-2 sm:w-96 bg-[#FFFFFF] border border-[#E7E5E4] rounded-[2px] py-2 z-50">
                      <div className="px-4 py-2 border-b border-[#E7E5E4] flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Radio className="w-3.5 h-3.5 text-[#D96538]" />
                          <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                            Alerts ({unreadCount})
                          </span>
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllRead}
                            className="text-[10px] text-[#D96538] font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-[#E7E5E4]">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-xs text-[#57534E]">
                            No active alerts.
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n._id || n.id}
                              className={`p-3 text-xs flex gap-3 ${
                                n.read ? "bg-[#FFFFFF]" : "bg-[#FAF7F2]"
                              }`}
                            >
                              <div className="mt-0.5 flex-shrink-0">
                                {n.type === "SAFETY" || n.type === "ALERT" ? (
                                  <AlertTriangle className="w-4 h-4 text-[#D96538]" />
                                ) : n.type === "CAPACITY" ? (
                                  <Lock className="w-4 h-4 text-[#1C1917]" />
                                ) : (
                                  <CheckCircle2 className="w-4 h-4 text-[#1C1917]" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start gap-2">
                                  <span className="font-semibold text-[#1C1917] break-words">
                                    {n.title}
                                  </span>
                                  <span className="text-[10px] text-[#57534E] flex-shrink-0">
                                    {new Date(n.createdAt).toLocaleTimeString([], {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#57534E] mt-0.5 leading-relaxed break-words">
                                  {n.detail}
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsOpen(!settingsOpen);
                      setNotificationsOpen(false);
                      setRoleMenuOpen(false);
                    }}
                    className="text-[#57534E] hover:text-[#D96538] transition-colors p-1.5 rounded-[2px] hover:bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                    title="Site settings"
                    aria-label="Site settings"
                  >
                    <Settings className="w-4 h-4" />
                  </button>

                  {settingsOpen && (
                    <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto mt-2 sm:w-96 bg-[#FFFFFF] border border-[#E7E5E4] rounded-[2px] p-5 z-50">
                      <div className="flex items-center justify-between pb-3 border-b border-[#E7E5E4] mb-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                          Site settings
                        </span>
                        <button
                          type="button"
                          onClick={() => setSettingsOpen(false)}
                          aria-label="Close site settings"
                          className="text-[#57534E] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                        <div>
                          <label
                            htmlFor="site-identifier-input"
                            className="block text-[11px] font-semibold text-[#57534E] uppercase"
                          >
                            Site identifier
                          </label>
                          <input
                            id="site-identifier-input"
                            type="text"
                            value={siteSettings.siteId || ""}
                            onChange={(e) =>
                              setSiteSettings({ ...siteSettings, siteId: e.target.value })
                            }
                            className="w-full mt-1 bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] px-3 py-1.5 font-mono text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D96538]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="telemetry-rate-select"
                            className="block text-[11px] font-semibold text-[#57534E] uppercase"
                          >
                            Telemetry sampling rate (DEMO DATA)
                          </label>
                          <select
                            id="telemetry-rate-select"
                            value={siteSettings.telemetryRate || "250Hz"}
                            onChange={(e) =>
                              setSiteSettings({ ...siteSettings, telemetryRate: e.target.value })
                            }
                            className="w-full mt-1 bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] px-3 py-1.5 font-mono text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D96538]"
                          >
                            <option value="125Hz">125 Hz</option>
                            <option value="250Hz">250 Hz</option>
                            <option value="500Hz">500 Hz</option>
                          </select>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-2">
                          <label htmlFor="require-reason-toggle" className="cursor-pointer">
                            <span className="font-semibold text-[#1C1917] block">
                              Require change reason
                            </span>
                            <span className="text-[10px] text-[#57534E]">
                              Record a reason for status and cohort edits
                            </span>
                          </label>
                          <input
                            id="require-reason-toggle"
                            type="checkbox"
                            checked={!!siteSettings.enforce21CFR11}
                            onChange={(e) =>
                              setSiteSettings({ ...siteSettings, enforce21CFR11: e.target.checked })
                            }
                            className="w-4 h-4 accent-[#D96538] cursor-pointer flex-shrink-0 focus:ring-2 focus:ring-[#D96538]"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={savingSettings}
                          className="w-full mt-4 bg-[#1C1917] hover:bg-[#D96538] text-white py-2 px-3 rounded-[2px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                        >
                          <Save className={`w-3.5 h-3.5 ${savingSettings ? "animate-spin" : ""}`} />
                          {savingSettings ? "Saving..." : "Save settings"}
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                <div className="h-4 w-px bg-[#E7E5E4]" />

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleMenuOpen(!roleMenuOpen);
                      setNotificationsOpen(false);
                      setSettingsOpen(false);
                    }}
                    className="flex items-center gap-1.5 sm:gap-2 cursor-pointer p-1 rounded-[2px] hover:bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                  >
                    <div className="w-7 h-7 rounded-[2px] bg-[#FFFFFF] border border-[#E7E5E4] flex items-center justify-center text-xs font-semibold text-[#1C1917]">
                      {roleDisplayName.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="hidden lg:flex flex-col text-left">
                      <span className="text-xs font-semibold leading-tight flex items-center gap-1 text-[#1C1917]">
                        {roleDisplayName}
                        <ChevronDown className="w-3 h-3 text-[#57534E]" />
                      </span>
                      <span className="text-[10px] text-[#57534E] flex items-center gap-1 font-mono">
                        <span>{resolvedRoleCode}</span>
                      </span>
                    </div>
                  </button>

                  {roleMenuOpen && (
                    <div className="absolute right-0 mt-2 w-60 bg-[#FFFFFF] border border-[#E7E5E4] rounded-[2px] py-1.5 z-50 text-[13px]">
                      <button
                        type="button"
                        onClick={() => {
                          setRoleMenuOpen(false);
                          setProfileModalOpen(true);
                        }}
                        className="w-full px-3.5 py-2 text-left text-[#1C1917] hover:text-[#D96538] hover:bg-[#FAF7F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                      >
                        Profile
                      </button>
                      <Link
                        href="/contact"
                        onClick={() => setRoleMenuOpen(false)}
                        className="block w-full px-3.5 py-2 text-[#1C1917] hover:text-[#D96538] hover:bg-[#FAF7F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                      >
                        Help &amp; Contact
                      </Link>
                      <Link
                        href="/privacy"
                        onClick={() => setRoleMenuOpen(false)}
                        className="block w-full px-3.5 py-2 text-[#1C1917] hover:text-[#D96538] hover:bg-[#FAF7F2] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                      >
                        Privacy &amp; Terms
                      </Link>
                      <div className="border-t border-[#E7E5E4] my-1" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full px-3.5 py-2 text-left text-[#D96538] hover:bg-[#FAF7F2] flex items-center gap-2 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/contact?subject=pilot"
                  className="hidden sm:inline-flex items-center bg-[#FFFFFF] hover:text-[#D96538] text-[#1C1917] border border-[#E7E5E4] px-3 py-1.5 rounded-[2px] text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                >
                  Request a pilot
                </Link>
                <Link
                  href={loginHref}
                  className="bg-[#D96538] hover:bg-[#1C1917] text-white px-3.5 py-1.5 rounded-[2px] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E7E5E4] py-3 space-y-2 bg-[#FAF7F2]">
            <div className="flex flex-col space-y-1">
              {mounted && isAuthenticated ? (
                <>
                  <div className="px-3 py-1.5 text-[10px] font-mono text-[#57534E] border-b border-[#E7E5E4] mb-1 flex items-center justify-between gap-2">
                    <span>
                      {roleDisplayName} · {resolvedRoleCode} ·{" "}
                      {currentUser?.siteId || siteSettings.siteId || "US-MA-001"}
                    </span>
                    <Link
                      href="/security"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-[#D96538] font-bold uppercase"
                    >
                      DEMO DATA
                    </Link>
                  </div>

                  {isDoctor && (
                    <Link
                      href="/investigator"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center gap-2.5 ${
                        pathname === "/investigator"
                          ? "bg-[#FFFFFF] text-[#1C1917] border-l-2 border-[#D96538]"
                          : "text-[#57534E] hover:text-[#D96538]"
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Investigator Hub</span>
                    </Link>
                  )}

                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center gap-2.5 ${
                        pathname === "/admin"
                          ? "bg-[#FFFFFF] text-[#D96538] border-l-2 border-[#D96538]"
                          : "text-[#57534E] hover:text-[#D96538]"
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5 text-[#D96538]" />
                      <span>Cohorts</span>
                    </Link>
                  )}

                  {(isAuditor || isAdmin) && (
                    <Link
                      href="/audit"
                      onClick={() => setMobileMenuOpen(false)}
                      className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center gap-2.5 ${
                        pathname === "/audit"
                          ? "bg-[#FFFFFF] text-[#D96538] border-l-2 border-[#D96538]"
                          : "text-[#57534E] hover:text-[#D96538]"
                      }`}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Audit trail</span>
                    </Link>
                  )}

                  {(isDoctor || isAdmin) && (
                    <Link
                      href="/screener"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs px-3 py-2 rounded-[2px] font-bold text-[#D96538] hover:bg-[#FFFFFF] transition-colors flex items-center gap-2.5"
                    >
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Screening</span>
                    </Link>
                  )}

                  <div className="border-t border-[#E7E5E4] pt-1 mt-1 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setProfileModalOpen(true);
                      }}
                      className="w-full text-xs px-3 py-2 text-left text-[#1C1917] hover:text-[#D96538]"
                    >
                      Profile
                    </button>
                    <Link
                      href="/contact"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs px-3 py-2 text-[#1C1917] hover:text-[#D96538]"
                    >
                      Help &amp; Contact
                    </Link>
                    <Link
                      href="/privacy"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-xs px-3 py-2 text-[#1C1917] hover:text-[#D96538]"
                    >
                      Privacy &amp; Terms
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-xs px-3 py-2 text-left text-[#D96538] font-semibold hover:bg-[#FFFFFF] transition-colors flex items-center gap-2 border-t border-[#E7E5E4] pt-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {PUBLIC_NAV_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-xs px-3 py-2 text-[#1C1917] hover:text-[#D96538] font-semibold hover:bg-[#FFFFFF]"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <Link
                    href="/contact?subject=pilot"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs px-3 py-2 text-[#1C1917] hover:text-[#D96538] font-semibold hover:bg-[#FFFFFF]"
                  >
                    Request a pilot
                  </Link>
                  <Link
                    href={loginHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs px-3 py-2 text-[#D96538] font-bold hover:bg-[#FFFFFF] flex items-center gap-2 border-t border-[#E7E5E4]"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>Sign in</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Role Session Profile Modal */}
      {profileModalOpen && mounted && isAuthenticated && (
        <div className="fixed inset-0 z-50 bg-[#1C1917]/40 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FFFFFF] border border-[#E7E5E4] rounded-[2px] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between border-b border-[#E7E5E4] pb-3">
              <span className="font-bold uppercase tracking-wider font-mono text-[#1C1917]">
                Staff Session Profile
              </span>
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                aria-label="Close profile modal"
                className="text-[#57534E] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1.5 font-mono text-[11px] text-[#57534E]">
              <div>
                <span className="text-[#1C1917] font-semibold">Role: </span>
                {roleDisplayName} ({resolvedRoleCode})
              </div>
              <div>
                <span className="text-[#1C1917] font-semibold">Account: </span>
                {currentUser?.email || "Authenticated session"}
              </div>
              <div>
                <span className="text-[#1C1917] font-semibold">Protocol: </span>
                AURA-2026-ONC · Site {currentUser?.siteId || siteSettings.siteId || "US-MA-001"}
              </div>
            </div>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setProfileModalOpen(false)}
                className="bg-[#1C1917] hover:bg-[#D96538] text-white px-4 py-1.5 rounded-[2px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}