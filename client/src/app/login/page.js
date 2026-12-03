"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  KeyRound,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
} from "lucide-react";
import { auraFetch } from "@/lib/api";

const fadeInUp = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    document.title = "Sign in · AURA";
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
    <div className="min-h-screen -mt-16 bg-[#F4F9FA] text-[#0F2942] flex flex-col justify-between font-sans overflow-x-hidden">
      {/* Top Branding Header */}
      <header className="border-b border-[#CBD5E1] bg-[#F4F9FA] px-4 md:px-8 py-3.5 flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
        >
          <span className="w-7 h-7 bg-[#005670] text-white flex items-center justify-center font-bold text-xs rounded-[2px]">
            A
          </span>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-sm text-[#0F2942] leading-none">
              AURA
            </span>
            <span className="text-[10px] font-mono text-[#666666] mt-0.5">
              AURA-2026-ONC · US-MA-001
            </span>
          </div>
        </Link>

        <Link
          href="/"
          className="text-xs font-semibold text-[#666666] hover:text-[#005670] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
        >
          ← Back to overview
        </Link>
      </header>

      {/* Main Sign-in Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 my-6">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="max-w-md w-full bg-[#FFFFFF] border border-[#CBD5E1] rounded-[2px] p-6 sm:p-8 space-y-6"
        >
          <div>
            <span className="text-[11px] font-mono text-[#666666]">
              Study AURA-2026-ONC
            </span>
            <h1 className="text-xl font-bold tracking-tight text-[#0F2942] mt-1">
              Sign in
            </h1>
            <p className="text-xs text-[#666666] mt-1">
              Sign in with your assigned staff account to open your workspace.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-[#0F2942] mb-1"
              >
                Email
              </label>
              <div className="relative">
                <Mail className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] pl-9 pr-3 py-2 text-xs font-mono text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                  required
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-[#0F2942] mb-1"
              >
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#666666]" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#F4F9FA] border border-[#CBD5E1] rounded-[2px] pl-9 pr-9 py-2 text-xs font-mono text-[#0F2942] focus:outline-none focus:ring-2 focus:ring-[#005670]"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#666666] hover:text-[#0F2942] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-2.5 bg-[#FFFFFF] border border-[#C92A2A] text-[#C92A2A] text-xs rounded-[2px] flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#005670] hover:bg-[#00A8B5] text-white py-2.5 px-4 rounded-[2px] text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
            >
              <span>{submitting ? "Signing in..." : "Sign in"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <p className="text-[12px] text-[#666666] leading-relaxed">
              By signing in you agree to the{" "}
              <Link
                href="/terms"
                className="text-[#0F2942] underline hover:text-[#005670] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
              >
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link
                href="/privacy"
                className="text-[#0F2942] underline hover:text-[#005670] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670] rounded-[2px]"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </form>

          <div className="border-t border-[#CBD5E1] pt-4 text-[11px] text-[#666666] flex items-center justify-between gap-2 font-mono">
            <span>Protocol: AURA-2026-ONC</span>
            <span>Session valid up to 8 hours</span>
          </div>
        </motion.div>
      </main>
    </div>
  );
}