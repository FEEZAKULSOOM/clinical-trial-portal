"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  KeyRound,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { auraFetch } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    document.title = "Sign in · AURA Clinical Intelligence";
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!email.trim() || !password.trim()) {
      setErrorMsg("Enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await auraFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password: password.trim() }),
      });

      if (res.success && res.user) {
        const normalizedRole = (res.user.role || "").toUpperCase();

        if (normalizedRole === "ADMIN") {
          router.push("/admin");
        } else if (normalizedRole === "AUDITOR") {
          router.push("/audit");
        } else {
          router.push("/investigator");
        }
      }
    } catch (err) {
      setErrorMsg(err.message || "Incorrect email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen -mt-16 bg-[#FAF7F2] text-[#1C1917] flex flex-col justify-between font-sans">
      {/* Top Branding Header */}
      <header className="border-b border-[#E7E5E4] bg-[#FAF7F2] px-4 md:px-8 py-3.5 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
        >
          <span className="w-7 h-7 bg-[#D96538] text-white flex items-center justify-center font-bold text-xs rounded-[2px]">
            A
          </span>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-sm text-[#1C1917] leading-none">
              AURA
            </span>
            <span className="text-[9px] font-mono text-[#57534E] uppercase tracking-wider mt-0.5">
              AURA-2026-ONC · US-MA-001
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="text-xs font-semibold text-[#57534E] hover:text-[#D96538] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
        >
          ← Back to overview
        </Link>
      </header>

      {/* Main Sign-in Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <div className="max-w-md w-full bg-white border border-[#E7E5E4] rounded-[2px] p-6 sm:p-8 space-y-6">
          <div>
            <span className="text-[10px] font-mono font-bold text-[#57534E] uppercase tracking-wider">
              Study AURA-2026-ONC
            </span>
            <h1 className="text-xl font-bold uppercase tracking-tight text-[#1C1917] mt-1">
              Sign in
            </h1>
            <p className="text-xs text-[#57534E] mt-1">
              Sign in with your assigned staff account to open your workspace.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-[11px] font-semibold text-[#57534E] uppercase tracking-wider mb-1 font-mono"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#57534E]" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] pl-9 pr-3 py-2 text-xs font-mono text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D96538]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-[11px] font-semibold text-[#57534E] uppercase tracking-wider mb-1 font-mono"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#57534E]" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E7E5E4] rounded-[2px] pl-9 pr-9 py-2 text-xs font-mono text-[#1C1917] focus:outline-none focus:ring-2 focus:ring-[#D96538]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#1C1917] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 bg-[#FAF7F2] border border-[#D96538] text-[#D96538] text-xs rounded-[2px] flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white py-2.5 px-4 rounded-[2px] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538]"
            >
              <span>{submitting ? "Signing in..." : "Sign in"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <p className="text-[12px] text-[#57534E] leading-relaxed">
              By signing in you agree to the{" "}
              <Link
                href="/terms"
                className="text-[#1C1917] underline hover:text-[#D96538] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
              >
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-[#1C1917] underline hover:text-[#D96538] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96538] rounded-[2px]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </form>

          <div className="border-t border-[#E7E5E4] pt-4 text-[10px] text-[#57534E] flex items-center justify-between gap-2 font-mono">
            <span>Protocol: AURA-2026-ONC</span>
            <span>You’ll stay signed in for up to 8 hours</span>
          </div>
        </div>
      </main>
    </div>
  );
}