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

export default function Header({ searchQuery, setSearchQuery, activeRole, setActiveRole }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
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

    const hydrateHeader = async () => {
      let authedUser = null;
      try {
        const meRes = await auraFetch("/auth/me");
        if (meRes?.success && meRes?.user) {
          const normalizedRole = String(meRes.user.role || "").toUpperCase();
          authedUser = {
            id: meRes.user.id || meRes.user._id,
            name: meRes.user.name,
            email: meRes.user.email,
            role: meRes.user.role,
            title: meRes.user.title,
            badge:
              normalizedRole === "ADMIN"
                ? "Admin"
                : normalizedRole === "INVESTIGATOR"
                ? "Doctor"
                : "Auditor",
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
    : currentUser?.title || currentUser?.role || "Staff";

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
    <header className="fixed top-0 left-0 right-0 z-40 bg-[#FFFFFF] border-b border-[#E8E0D4] px-4 md:px-6 lg:px-8">
      <div className="h-16 flex items-center justify-between gap-2">
        {/* Left: Brand & Navigation */}
        <div className="flex items-center gap-3 sm:gap-4 md:gap-6 min-w-0">
          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              setNotificationsOpen(false);
              setSettingsOpen(false);
              setRoleMenuOpen(false);
            }}
            className="md:hidden p-1.5 text-[#1C1917] hover:bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] transition-colors flex-shrink-0"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link
            href="/"
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity cursor-pointer flex-shrink-0"
          >
            <span className="w-7 h-7 bg-[#D96538] text-white flex items-center justify-center font-bold text-xs rounded-[2px] shadow-sm">
              A
            </span>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-[#1C1917] leading-none">
                AURA
              </span>
              <span className="text-[9px] font-mono text-[#9E9484] uppercase tracking-wider mt-0.5 hidden sm:block">
                AURA-2026-ONC · {siteSettings.siteId || "US-MA-001"}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2 text-xs font-medium text-[#9E9484] ml-2 flex-wrap">
            {mounted && isAuthenticated ? (
              <>
                {isDoctor && (
                  <Link
                    href="/investigator"
                    className={`transition-colors py-1 px-2 flex items-center gap-1.5 whitespace-nowrap ${
                      pathname === "/investigator"
                        ? "text-[#1C1917] font-bold border-b-2 border-[#1C1917]"
                        : "text-[#9E9484] hover:text-[#1C1917]"
                    }`}
                  >
                    <Stethoscope className="w-3.5 h-3.5 text-[#D96538]" />
                    <span>Investigator Hub</span>
                  </Link>
                )}

                {isAdmin && (
                  <Link
                    href="/admin"
                    className={`transition-colors py-1 px-2 flex items-center gap-1.5 whitespace-nowrap ${
                      pathname === "/admin"
                        ? "text-[#1C1917] font-bold border-b-2 border-[#D96538]"
                        : "text-[#9E9484] hover:text-[#1C1917]"
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 text-[#D96538]" />
                    <span>Cohorts</span>
                  </Link>
                )}

                {(isAuditor || isAdmin) && (
                  <Link
                    href="/audit"
                    className={`transition-colors py-1 px-2.5 rounded-[2px] border flex items-center gap-1.5 whitespace-nowrap ${
                      pathname === "/audit"
                        ? "border-[#477955] text-[#477955] bg-[#477955]/10 font-bold"
                        : "border-[#E8E0D4] text-[#1C1917] hover:bg-[#FAF7F2]"
                    }`}
                  >
                    <Shield className="w-3.5 h-3.5 text-[#477955]" />
                    <span>Audit trail</span>
                  </Link>
                )}

                {(isDoctor || isAdmin) && (
                  <>
                    <span className="text-[#E8E0D4]">/</span>
                    <Link
                      href="/screener"
                      className={`transition-colors px-2 py-0.5 rounded-[2px] border whitespace-nowrap ${
                        pathname === "/screener"
                          ? "border-[#D96538] text-white bg-[#D96538] font-semibold"
                          : "border-[#D96538]/40 text-[#D96538] font-semibold hover:bg-[#D96538] hover:text-white"
                      }`}
                    >
                      Screening
                    </Link>
                  </>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className={`transition-colors py-1 px-1.5 whitespace-nowrap ${
                    pathname === "/"
                      ? "text-[#1C1917] font-bold border-b-2 border-[#1C1917]"
                      : "text-[#9E9484] hover:text-[#1C1917]"
                  }`}
                >
                  Overview
                </Link>
                <span className="text-[#E8E0D4]">/</span>
                <Link
                  href="/screener"
                  className={`transition-colors px-2 py-0.5 rounded-[2px] border whitespace-nowrap ${
                    pathname === "/screener"
                      ? "border-[#D96538] text-white bg-[#D96538] font-semibold"
                      : "border-[#D96538]/40 text-[#D96538] font-semibold hover:bg-[#D96538] hover:text-white"
                  }`}
                >
                  Screening
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* Center Desktop Search */}
        {mounted && isAuthenticated && typeof setSearchQuery === "function" && (
          <div className="flex-1 max-w-xs md:max-w-md mx-3 md:mx-6 relative hidden lg:block">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9484]" />
            <input
              type="text"
              placeholder="Search candidates or IDs..."
              value={searchQuery || ""}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] pl-9 pr-4 py-1.5 text-xs text-[#1C1917] placeholder-[#9E9484] focus:outline-none focus:border-[#D96538] transition-colors"
            />
          </div>
        )}

        {/* Right Tools & Account Session */}
        <div className="flex items-center gap-2 md:gap-3 relative flex-shrink-0">
          {mounted && isAuthenticated ? (
            <>
              <div className="relative">
                <button
                  onClick={() => {
                    setNotificationsOpen(!notificationsOpen);
                    setSettingsOpen(false);
                    setRoleMenuOpen(false);
                  }}
                  className="text-[#9E9484] hover:text-[#1C1917] transition-colors p-1.5 relative rounded-[2px] hover:bg-[#FAF7F2]"
                  title="Alerts"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-[#D96538] rounded-full ring-2 ring-white" />
                  )}
                </button>

                {notificationsOpen && (
                  <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto mt-2 sm:w-96 bg-white border border-[#E8E0D4] shadow-2xl rounded-[2px] py-2 z-50">
                    <div className="px-4 py-2 border-b border-[#E8E0D4] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Radio className="w-3.5 h-3.5 text-[#D96538]" />
                        <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                          Alerts ({unreadCount})
                        </span>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllRead}
                          className="text-[10px] text-[#D96538] font-semibold hover:underline"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-[#E8E0D4]/60">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-xs text-[#9E9484]">
                          No active alerts.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n._id || n.id}
                            className={`p-3 text-xs flex gap-3 ${n.read ? "bg-white" : "bg-[#FAF7F2]/80"}`}
                          >
                            <div className="mt-0.5 flex-shrink-0">
                              {n.type === "SAFETY" || n.type === "ALERT" ? (
                                <AlertTriangle className="w-4 h-4 text-[#D96538]" />
                              ) : n.type === "CAPACITY" ? (
                                <Lock className="w-4 h-4 text-[#C58B39]" />
                              ) : (
                                <CheckCircle2 className="w-4 h-4 text-[#477955]" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex justify-between items-start gap-2">
                                <span className="font-semibold text-[#1C1917] break-words">
                                  {n.title}
                                </span>
                                <span className="text-[10px] text-[#9E9484] flex-shrink-0">
                                  {new Date(n.createdAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              </div>
                              <p className="text-[11px] text-[#9E9484] mt-0.5 leading-relaxed break-words">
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
                  onClick={() => {
                    setSettingsOpen(!settingsOpen);
                    setNotificationsOpen(false);
                    setRoleMenuOpen(false);
                  }}
                  className="text-[#9E9484] hover:text-[#1C1917] transition-colors p-1.5 rounded-[2px] hover:bg-[#FAF7F2]"
                  title="Site settings"
                >
                  <Settings className="w-4 h-4" />
                </button>

                {settingsOpen && (
                  <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto mt-2 sm:w-96 bg-white border border-[#E8E0D4] shadow-2xl rounded-[2px] p-5 z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D4] mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                        Site settings
                      </span>
                      <button
                        onClick={() => setSettingsOpen(false)}
                        className="text-[#9E9484] hover:text-[#1C1917]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                      <div>
                        <label className="block text-[11px] font-semibold text-[#9E9484] uppercase">
                          Site identifier
                        </label>
                        <input
                          type="text"
                          value={siteSettings.siteId || ""}
                          onChange={(e) => setSiteSettings({ ...siteSettings, siteId: e.target.value })}
                          className="w-full mt-1 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3 py-1.5 font-mono text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-[#9E9484] uppercase">
                          Telemetry sampling rate
                        </label>
                        <select
                          value={siteSettings.telemetryRate || "250Hz"}
                          onChange={(e) =>
                            setSiteSettings({ ...siteSettings, telemetryRate: e.target.value })
                          }
                          className="w-full mt-1 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3 py-1.5 font-mono text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                        >
                          <option value="125Hz">125 Hz</option>
                          <option value="250Hz">250 Hz</option>
                          <option value="500Hz">500 Hz</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2">
                        <div>
                          <span className="font-semibold text-[#1C1917] block">
                            Require change reason
                          </span>
                          <span className="text-[10px] text-[#9E9484]">
                            Record a reason for status and cohort edits
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={!!siteSettings.enforce21CFR11}
                          onChange={(e) =>
                            setSiteSettings({ ...siteSettings, enforce21CFR11: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#D96538] cursor-pointer flex-shrink-0"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="w-full mt-4 bg-[#1C1917] hover:bg-[#D96538] text-white py-2 px-3 rounded-[2px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                      >
                        <Save className={`w-3.5 h-3.5 ${savingSettings ? "animate-spin" : ""}`} />
                        {savingSettings ? "Saving..." : "Save settings"}
                      </button>
                    </form>
                  </div>
                )}
              </div>

              <div className="h-4 w-px bg-[#E8E0D4]" />

              <div className="relative">
                <button
                  onClick={() => {
                    setRoleMenuOpen(!roleMenuOpen);
                    setNotificationsOpen(false);
                    setSettingsOpen(false);
                  }}
                  className="flex items-center gap-1.5 sm:gap-2 cursor-pointer focus:outline-none p-1 rounded-[2px] hover:bg-[#FAF7F2]"
                >
                  <div className="w-7 h-7 rounded-[2px] bg-[#E8E0D4] border border-[#D96538]/30 flex items-center justify-center text-xs font-semibold text-[#1C1917]">
                    {roleDisplayName.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-xs font-semibold leading-tight flex items-center gap-1">
                      {roleDisplayName}
                      <ChevronDown className="w-3 h-3 text-[#9E9484]" />
                    </span>
                    <span className="text-[10px] text-[#9E9484] flex items-center gap-1">
                      <span>{currentUser?.role || (isAdmin ? "ADMIN" : isDoctor ? "INVESTIGATOR" : "AUDITOR")}</span>
                      {isAdmin && (
                        <span className="text-[9px] bg-[#D96538]/10 text-[#D96538] font-mono px-1 rounded-[2px]">
                          ADMIN
                        </span>
                      )}
                    </span>
                  </div>
                </button>

                {roleMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E8E0D4] shadow-2xl rounded-[2px] py-2 z-50">
                    <div className="px-3.5 py-1.5 text-[10px] font-semibold text-[#9E9484] uppercase tracking-wider border-b border-[#E8E0D4]">
                      Signed-in session
                    </div>

                    <div className="px-2 pt-1 pb-1 border-b border-[#E8E0D4]">
                      <button
                        onClick={handleLogout}
                        className="w-full px-3 py-2 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-semibold transition-colors rounded-[2px]"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign out</span>
                      </button>
                    </div>

                    <div className="p-3.5 bg-[#FAF7F2] m-2 rounded-[2px] border border-[#E8E0D4] space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1C1917]">{roleDisplayName}</span>
                        <span className="text-[9px] font-mono font-bold uppercase px-1 rounded-[2px] bg-white border border-[#E8E0D4]">
                          {currentUser?.role ||
                            (isAdmin ? "ADMIN" : isDoctor ? "INVESTIGATOR" : "AUDITOR")}
                        </span>
                      </div>
                      <span className="text-[10px] text-[#9E9484] block font-mono break-all">
                        {currentUser?.email}
                      </span>
                      <span className="text-[10px] text-[#9E9484] block font-mono">
                        Study: AURA-2026-ONC · Site:{" "}
                        {currentUser?.siteId || siteSettings.siteId || "US-MA-001"}
                      </span>
                      <span className="text-[10px] text-[#9E9484] block pt-0.5">
                        Session stays active for up to 8 hours.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Link
              href={loginHref}
              className="bg-[#1C1917] hover:bg-[#D96538] text-white px-3.5 py-1.5 rounded-[2px] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign in</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E0D4] py-3 space-y-2">
          <div className="flex flex-col space-y-1">
            {mounted && isAuthenticated ? (
              <>
                <button
                  onClick={handleLogout}
                  className="w-full text-xs px-3 py-2 text-left text-red-600 font-semibold hover:bg-red-50 transition-colors flex items-center gap-2.5 border-b border-[#E8E0D4] mb-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign out</span>
                </button>

                <div className="px-3 py-1.5 text-[10px] font-mono text-[#9E9484] border-b border-[#E8E0D4]/60 mb-1">
                  {roleDisplayName} · {currentUser?.role || (isAdmin ? "ADMIN" : isDoctor ? "INVESTIGATOR" : "AUDITOR")} ·{" "}
                  {currentUser?.siteId || siteSettings.siteId || "US-MA-001"}
                </div>

                {isDoctor && (
                  <Link
                    href="/investigator"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center justify-between ${
                      pathname === "/investigator"
                        ? "bg-[#FAF7F2] text-[#1C1917] border-l-2 border-[#1C1917]"
                        : "text-[#9E9484]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Activity className="w-3.5 h-3.5" />
                      <span>Investigator Hub</span>
                    </div>
                  </Link>
                )}

                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center justify-between ${
                      pathname === "/admin"
                        ? "bg-[#FAF7F2] text-[#D96538] border-l-2 border-[#D96538]"
                        : "text-[#9E9484]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Layers className="w-3.5 h-3.5 text-[#D96538]" />
                      <span>Cohorts</span>
                    </div>
                  </Link>
                )}

                {(isAuditor || isAdmin) && (
                  <Link
                    href="/audit"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center justify-between ${
                      pathname === "/audit"
                        ? "bg-[#FAF7F2] text-[#D96538] border-l-2 border-[#D96538]"
                        : "text-[#9E9484]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>Audit trail</span>
                    </div>
                  </Link>
                )}

                {(isDoctor || isAdmin) && (
                  <Link
                    href="/screener"
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-xs px-3 py-2 rounded-[2px] font-bold text-[#D96538] hover:bg-[#FAF7F2] transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <PlusCircle className="w-3.5 h-3.5" />
                      <span>Screening</span>
                    </div>
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs px-3 py-2 text-[#1C1917] font-semibold hover:bg-[#FAF7F2]"
                >
                  Overview
                </Link>
                <Link
                  href="/screener"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs px-3 py-2 text-[#D96538] font-bold hover:bg-[#FAF7F2]"
                >
                  Screening
                </Link>
                <Link
                  href={loginHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs px-3 py-2 text-[#1C1917] font-semibold hover:bg-[#FAF7F2] flex items-center gap-2 border-t border-[#E8E0D4]"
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
  );
}
