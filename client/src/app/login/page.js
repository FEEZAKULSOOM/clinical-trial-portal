"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ShieldCheck, 
  Stethoscope, 
  UserCog, 
  Shield, 
  ArrowRight, 
  KeyRound,
  Mail,
  AlertCircle
} from "lucide-react";
import { auraFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [selectedPreset, setSelectedPreset] = useState("doctor");
  const [email, setEmail] = useState("doctor@aura.org");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const staffProfiles = [
    {
      id: "doctor",
      name: "Dr. Sarah Lin",
      role: "INVESTIGATOR",
      displayRole: "Principal Investigator",
      email: "doctor@aura.org",
      badge: "Doctor",
      targetPath: "/investigator",
      icon: Stethoscope,
      isAdmin: false,
      desc: "Patient dossiers, baseline biomarkers, telemetry monitoring, and Phase II inclusion sign-off."
    },
    {
      id: "admin",
      name: "Marcus Thorne",
      role: "ADMIN",
      displayRole: "Site Administrator",
      email: "admin@aura.org",
      badge: "Admin",
      targetPath: "/admin",
      icon: UserCog,
      isAdmin: true,
      desc: "Protocol freeze gates, cohort quota capacity overrides, and operator role delegation."
    },
    {
      id: "auditor",
      name: "FDA Lead Auditor",
      role: "AUDITOR",
      displayRole: "Compliance Officer",
      email: "auditor@aura.org",
      badge: "Auditor",
      targetPath: "/audit",
      icon: Shield,
      isAdmin: false,
      desc: "Read-only access to tamper-evident SHA-256 mutation ledgers and regulatory CSV exports."
    }
  ];

  const handleSelectPreset = (p) => {
    setSelectedPreset(p.id);
    setEmail(p.email);
    setPassword(""); // Keep password blank so the user must type it
    setErrorMsg("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Institutional email and cryptographic password are required.");
      return;
    }

    setSubmitting(true);

    try {
      // 1. Send credentials to Node/Express backend for bcrypt + JWT verification
      const res = await auraFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });

      if (res.success && res.user) {
        // 2. Persist client-side display session
        const normalizedRole = (res.user.role || "").toUpperCase();
        const authSession = {
          id: res.user.id,
          name: res.user.name,
          email: res.user.email,
          role: res.user.role,
          title: res.user.title,
          badge: normalizedRole === "ADMIN" ? "Admin" : normalizedRole === "INVESTIGATOR" ? "Doctor" : "Auditor",
          isAdmin: normalizedRole === "ADMIN",
          siteId: res.user.siteId || "US-MA-001",
          authenticatedAt: new Date().toISOString()
        };

        localStorage.setItem("aura_active_role", JSON.stringify(authSession));

        // 3. Strict redirect to the assigned clinical workstation
        if (normalizedRole === "ADMIN") {
          router.push("/admin");
        } else if (normalizedRole === "AUDITOR") {
          router.push("/audit");
        } else {
          router.push("/investigator");
        }
      }
    } catch (err) {
      // Captures 401 Unauthorized from bcrypt.compare failure
      setErrorMsg(err.message || "Invalid institutional credentials. Incorrect password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex flex-col justify-between font-sans">
      
      {/* Top Branding Header */}
      <header className="border-b border-[#E8E0D4] bg-white px-4 md:px-8 py-3.5 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-7 h-7 bg-[#D96538] text-white flex items-center justify-center font-bold text-xs rounded-[2px] shadow-sm">
            A
          </span>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-sm text-[#1C1917] leading-none">
              AURA
            </span>
            <span className="text-[9px] font-mono text-[#9E9484] uppercase tracking-wider mt-0.5">
              Clinical Intelligence
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="text-xs font-semibold text-[#9E9484] hover:text-[#1C1917] transition-colors"
        >
          ← Return to Public Protocol
        </Link>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="max-w-xl w-full bg-white border border-[#E8E0D4] rounded-[2px] shadow-sm p-6 sm:p-8 space-y-6">
          
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#477955]" />
              <span className="text-[10px] font-mono font-bold text-[#477955] uppercase tracking-wider">
                FDA 21 CFR Part 11 Subpart B Authentication Gateway
              </span>
            </div>
            <h1 className="text-xl font-bold uppercase tracking-tight text-[#1C1917] mt-1.5">
              Institutional Staff Portal
            </h1>
            <p className="text-xs text-[#9E9484] mt-0.5">
              Authenticate via cryptographic credentials to access your designated clinical workstation.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Operator Persona Selection */}
            <div>
              <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-2 font-mono">
                Select Authorized Clinical Identity
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {staffProfiles.map((p) => {
                  const Icon = p.icon;
                  const isSelected = selectedPreset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPreset(p)}
                      className={`p-3 text-left border rounded-[2px] transition-all flex flex-col justify-between space-y-2 ${
                        isSelected
                          ? "border-[#D96538] bg-[#FAF7F2] ring-1 ring-[#D96538]"
                          : "border-[#E8E0D4] bg-white hover:bg-[#FAF7F2]/60"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Icon className={`w-4 h-4 ${isSelected ? "text-[#D96538]" : "text-[#9E9484]"}`} />
                        <span className="text-[9px] font-mono font-bold uppercase px-1 rounded-[2px] bg-white border border-[#E8E0D4]">
                          {p.badge}
                        </span>
                      </div>
                      <div>
                        <span className="text-xs font-bold text-[#1C1917] block leading-tight">
                          {p.name}
                        </span>
                        <span className="text-[10px] text-[#9E9484] block mt-0.5">
                          {p.displayRole}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Credential Inputs */}
            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1 font-mono">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9484]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] pl-9 pr-3 py-2 text-xs font-mono text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9E9484] uppercase tracking-wider mb-1 font-mono">
                  Cryptographic Password
                </label>
                <div className="relative">
                  <KeyRound className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9484]" />
                  <input
                    type="password"
                    placeholder="Enter institutional password (e.g. password123)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D4] rounded-[2px] pl-9 pr-3 py-2 text-xs font-mono text-[#1C1917] focus:outline-none focus:border-[#D96538]"
                    required
                  />
                </div>
              </div>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 text-xs rounded-[2px] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white py-2.5 px-4 rounded-[2px] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50 shadow-sm"
            >
              <span>{submitting ? "Verifying E-Signature Authority..." : "Authorize Station Entry"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="border-t border-[#E8E0D4] pt-4 text-[10px] text-[#9E9484] flex items-center justify-between font-mono">
            <span>Protocol: AURA-2026-ONC</span>
            <span>Cryptographic Session TTL: 8 Hours</span>
          </div>

        </div>
      </main>

      {/* Institutional Compliance Notice */}
      <footer className="border-t border-[#E8E0D4] bg-white p-4 text-center text-[10px] text-[#9E9484] font-mono">
        Authorized personnel only. Access is continuously logged and verified against the 21 CFR Part 11 SHA-256 mutation ledger.
      </footer>

    </div>
  );
}