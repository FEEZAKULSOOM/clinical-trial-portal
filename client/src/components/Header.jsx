"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Search, 
  Bell, 
  Settings, 
  ChevronDown, 
  Shield, 
  Stethoscope, 
  UserCog, 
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
  PlusCircle
} from "lucide-react";
import { auraFetch } from "@/lib/api";

export default function Header({ searchQuery, setSearchQuery, activeRole, setActiveRole }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Live Database Backed State
  const [siteSettings, setSiteSettings] = useState({
    siteId: "US-MA-001",
    telemetryRate: "250Hz",
    enforce21CFR11: true,
    alertThreshold: "High Only"
  });

  const [notifications, setNotifications] = useState([]);

  const syncSystemData = async () => {
    try {
      const [alertsRes, configRes] = await Promise.all([
        auraFetch("/alerts").catch(() => null),
        auraFetch("/config").catch(() => null)
      ]);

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
    syncSystemData();
  }, []);

  const roles = [
    { 
      name: "Dr. Sarah Lin", 
      role: "Principal Investigator", 
      badge: "Doctor", 
      path: "/investigator", 
      icon: Stethoscope,
      isAdmin: false 
    },
    { 
      name: "Marcus Thorne", 
      role: "Site Administrator", 
      badge: "Admin", 
      path: "/admin", 
      icon: UserCog,
      isAdmin: true 
    },
    { 
      name: "FDA Lead Auditor", 
      role: "Compliance Officer", 
      badge: "Auditor", 
      path: "/audit", 
      icon: Shield,
      isAdmin: false 
    },
  ];

  // Active identity state
  const currentRoleObj = activeRole || (
    pathname.startsWith("/admin") ? roles[1] : pathname.startsWith("/audit") ? roles[2] : roles[0]
  );

  const isAdmin = currentRoleObj.isAdmin;
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = async () => {
    try {
      await auraFetch("/alerts/mark-all-read", { method: "PATCH" });
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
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
    <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b border-[#E8E0D4] px-4 md:px-6 lg:px-8">
      <div className="h-16 flex items-center justify-between">
        
        {/* Left: Brand & Navigation */}
        <div className="flex items-center gap-3 sm:gap-4 md:gap-6">
          <button
            onClick={() => {
              setMobileMenuOpen(!mobileMenuOpen);
              setNotificationsOpen(false);
              setSettingsOpen(false);
              setRoleMenuOpen(false);
            }}
            className="md:hidden p-1.5 text-[#1C1917] hover:bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <Link 
            href="/" 
            className="flex items-center gap-2.5 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="w-7 h-7 bg-[#D96538] text-white flex items-center justify-center font-bold text-xs rounded-[2px] shadow-sm">
              A
            </span>
            <div className="flex flex-col">
              <span className="font-bold tracking-tight text-sm text-[#1C1917] leading-none">
                AURA
              </span>
              <span className="text-[9px] font-mono text-[#9E9484] uppercase tracking-wider mt-0.5 hidden sm:block">
                Clinical Intelligence
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-2 text-xs font-medium text-[#9E9484] ml-2">
            <Link
              href="/investigator"
              className={`transition-colors py-1 px-1.5 ${
                pathname === "/investigator"
                  ? "text-[#1C1917] font-bold border-b-2 border-[#1C1917]"
                  : "text-[#9E9484] hover:text-[#1C1917]"
              }`}
            >
              Investigator Hub
            </Link>

            {/* Admin Panel link conditionally rendered only for Admin role */}
            {isAdmin && (
              <>
                <span className="text-[#E8E0D4]">/</span>
                <Link
                  href="/admin"
                  className={`transition-colors py-1 px-1.5 flex items-center gap-1 ${
                    pathname === "/admin"
                      ? "text-[#1C1917] font-bold border-b-2 border-[#D96538]"
                      : "text-[#9E9484] hover:text-[#1C1917]"
                  }`}
                >
                  <Lock className="w-3 h-3 text-[#D96538]" />
                  <span>Admin Panel</span>
                </Link>
              </>
            )}

            <span className="text-[#E8E0D4]">/</span>
            <Link
              href="/audit"
              className={`transition-colors px-2 py-0.5 rounded-[2px] border ${
                pathname === "/audit"
                  ? "border-[#D96538] text-[#D96538] bg-[#FAF7F2] font-semibold"
                  : "border-transparent text-[#9E9484] hover:text-[#1C1917]"
              }`}
            >
              21 CFR Part 11 Audit
            </Link>

            <span className="text-[#E8E0D4]">/</span>
            <Link
              href="/screener"
              className={`transition-colors px-2 py-0.5 rounded-[2px] border ${
                pathname === "/screener"
                  ? "border-[#D96538] text-white bg-[#D96538] font-semibold"
                  : "border-[#D96538]/40 text-[#D96538] font-semibold hover:bg-[#D96538] hover:text-white"
              }`}
            >
              + Intake Screener
            </Link>
          </nav>
        </div>

        {/* Center Desktop Search */}
        <div className="flex-1 max-w-xs md:max-w-md mx-3 md:mx-6 relative hidden lg:block">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9484]" />
          <input
            type="text"
            placeholder="Search candidates, trials, or biomarkers..."
            value={searchQuery || ""}
            onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
            className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] pl-9 pr-4 py-1.5 text-xs text-[#1C1917] placeholder-[#9E9484] focus:outline-none focus:border-[#D96538] transition-colors"
          />
        </div>

        {/* Right Tools & Role Menu */}
        <div className="flex items-center gap-2 md:gap-3 relative">
          
          {/* Notifications Bell */}
          <div className="relative">
            <button 
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setSettingsOpen(false);
                setRoleMenuOpen(false);
              }}
              className="text-[#9E9484] hover:text-[#1C1917] transition-colors p-1.5 relative rounded-[2px] hover:bg-[#FAF7F2]"
              title="Database Telemetry Alerts"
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
                    <Radio className="w-3.5 h-3.5 text-[#D96538] animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                      Live DB Telemetry Alerts ({unreadCount})
                    </span>
                  </div>
                  {unreadCount > 0 && (
                    <button onClick={markAllRead} className="text-[10px] text-[#D96538] font-semibold hover:underline">
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#E8E0D4]/60">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[#9E9484]">
                      No active telemetry alerts recorded in database.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div key={n._id || n.id} className={`p-3 text-xs flex gap-3 ${n.read ? "bg-white" : "bg-[#FAF7F2]/80"}`}>
                        <div className="mt-0.5">
                          {n.type === "SAFETY" || n.type === "ALERT" ? (
                            <AlertTriangle className="w-4 h-4 text-[#D96538]" />
                          ) : n.type === "CAPACITY" ? (
                            <Lock className="w-4 h-4 text-[#C58B39]" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-[#477955]" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <span className="font-semibold text-[#1C1917]">{n.title}</span>
                            <span className="text-[10px] text-[#9E9484]">
                              {new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#9E9484] mt-0.5 leading-relaxed">{n.detail}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Settings Modal Toggle */}
          <div className="relative">
            <button 
              onClick={() => {
                setSettingsOpen(!settingsOpen);
                setNotificationsOpen(false);
                setRoleMenuOpen(false);
              }}
              className="text-[#9E9484] hover:text-[#1C1917] transition-colors p-1.5 rounded-[2px] hover:bg-[#FAF7F2]"
              title="Trial Site Settings"
            >
              <Settings className="w-4 h-4" />
            </button>

            {settingsOpen && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-16 sm:top-auto mt-2 sm:w-96 bg-white border border-[#E8E0D4] shadow-2xl rounded-[2px] p-5 z-50">
                <div className="flex items-center justify-between pb-3 border-b border-[#E8E0D4] mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1C1917]">
                    MongoDB Protocol Parameters
                  </span>
                  <button onClick={() => setSettingsOpen(false)} className="text-[#9E9484] hover:text-[#1C1917]">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-semibold text-[#9E9484] uppercase">Site Registry Identifier</label>
                    <input
                      type="text"
                      value={siteSettings.siteId || ""}
                      onChange={(e) => setSiteSettings({ ...siteSettings, siteId: e.target.value })}
                      className="w-full mt-1 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3 py-1.5 font-mono text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#9E9484] uppercase">ECG Waveform Sampling Rate</label>
                    <select
                      value={siteSettings.telemetryRate || "250Hz"}
                      onChange={(e) => setSiteSettings({ ...siteSettings, telemetryRate: e.target.value })}
                      className="w-full mt-1 bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] px-3 py-1.5 font-mono text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                    >
                      <option value="125Hz">125 Hz (Bandwidth Optimized)</option>
                      <option value="250Hz">250 Hz (Clinical Standard)</option>
                      <option value="500Hz">500 Hz (Diagnostic High-Res)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="font-semibold text-[#1C1917] block">21 CFR Part 11 Enforce Digest</span>
                      <span className="text-[10px] text-[#9E9484]">Mandatory SHA-256 for all writes</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!siteSettings.enforce21CFR11}
                      onChange={(e) => setSiteSettings({ ...siteSettings, enforce21CFR11: e.target.checked })}
                      className="w-4 h-4 accent-[#D96538] cursor-pointer"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="w-full mt-4 bg-[#1C1917] hover:bg-[#D96538] text-white py-2 px-3 rounded-[2px] font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                  >
                    <Save className={`w-3.5 h-3.5 ${savingSettings ? "animate-spin" : ""}`} />
                    {savingSettings ? "Persisting to Atlas..." : "Save Protocol Parameters"}
                  </button>
                </form>
              </div>
            )}
          </div>

          <div className="h-4 w-px bg-[#E8E0D4]" />

          {/* User Role Matrix Dropdown */}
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
                {currentRoleObj.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-semibold leading-tight flex items-center gap-1">
                  {currentRoleObj.name}
                  <ChevronDown className="w-3 h-3 text-[#9E9484]" />
                </span>
                <span className="text-[10px] text-[#9E9484] flex items-center gap-1">
                  <span>{currentRoleObj.role}</span>
                  {currentRoleObj.isAdmin && (
                    <span className="text-[9px] bg-[#D96538]/10 text-[#D96538] font-mono px-1 rounded-[2px]">ADMIN</span>
                  )}
                </span>
              </div>
            </button>

            {roleMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E8E0D4] shadow-2xl rounded-[2px] py-1.5 z-50">
                <div className="px-3 py-1.5 text-[10px] font-semibold text-[#9E9484] uppercase tracking-wider border-b border-[#E8E0D4]">
                  Active Role Delegation Log
                </div>
                {roles.map((r) => {
                  const Icon = r.icon;
                  const isSelected = currentRoleObj.role === r.role;
                  return (
                    <button
                      key={r.role}
                      onClick={() => {
                        if (setActiveRole) setActiveRole(r);
                        setRoleMenuOpen(false);
                        router.push(r.path);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center gap-2.5 transition-colors ${
                        isSelected ? "bg-[#FAF7F2] font-semibold" : "hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 text-[#D96538]" />
                      <div className="flex flex-col">
                        <span className="text-[#1C1917] flex items-center gap-1.5">
                          {r.name}
                          {r.isAdmin && (
                            <span className="text-[9px] bg-[#D96538]/10 text-[#D96538] font-mono px-1 rounded-[2px]">ADMIN</span>
                          )}
                        </span>
                        <span className="text-[10px] text-[#9E9484]">{r.role}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E0D4] py-3 space-y-2">
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9484]" />
            <input
              type="text"
              placeholder="Search trials or biomarkers..."
              value={searchQuery || ""}
              onChange={(e) => setSearchQuery && setSearchQuery(e.target.value)}
              className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] pl-8 pr-3 py-1.5 text-xs text-[#1C1917] placeholder-[#9E9484] focus:outline-none focus:border-[#D96538]"
            />
          </div>

          <div className="flex flex-col space-y-1">
            <Link
              href="/investigator"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center justify-between ${
                pathname === "/investigator" ? "bg-[#FAF7F2] text-[#1C1917] border-l-2 border-[#1C1917]" : "text-[#9E9484]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Activity className="w-3.5 h-3.5" />
                <span>Investigator Hub</span>
              </div>
            </Link>

            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center justify-between ${
                  pathname === "/admin" ? "bg-[#FAF7F2] text-[#D96538] border-l-2 border-[#D96538]" : "text-[#9E9484]"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Layers className="w-3.5 h-3.5 text-[#D96538]" />
                  <span>Admin Panel</span>
                </div>
              </Link>
            )}

            <Link
              href="/audit"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-xs px-3 py-2 rounded-[2px] font-semibold transition-colors flex items-center justify-between ${
                pathname === "/audit" ? "bg-[#FAF7F2] text-[#D96538] border-l-2 border-[#D96538]" : "text-[#9E9484]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>21 CFR Part 11 Audit</span>
              </div>
            </Link>

            <Link
              href="/screener"
              onClick={() => setMobileMenuOpen(false)}
              className="text-xs px-3 py-2 rounded-[2px] font-bold text-[#D96538] hover:bg-[#FAF7F2] transition-colors flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <PlusCircle className="w-3.5 h-3.5" />
                <span>+ Intake Screener</span>
              </div>
            </Link>
          </div>

          <div className="pt-2 border-t border-[#E8E0D4] px-3 flex items-center justify-between text-[11px]">
            <span className="text-[#9E9484]">Active Identity:</span>
            <span className="font-semibold text-[#1C1917]">
              {currentRoleObj.name} ({currentRoleObj.badge})
            </span>
          </div>
        </div>
      )}
    </header>
  );
}