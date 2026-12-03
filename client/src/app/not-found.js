import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F4F9FA] text-[#0F2942] flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-[#FFFFFF] border border-[#CBD5E1] p-6 sm:p-8 text-center space-y-4 rounded-[2px]">
        <span className="text-[11px] font-mono font-semibold text-[#005670] bg-[#F4F9FA] border border-[#CBD5E1] px-2.5 py-0.5 rounded-[2px] inline-block">
          HTTP 404 · Page not found
        </span>
        <h1 className="text-base font-bold text-[#0F2942] tracking-tight">
          Requested page not found
        </h1>
        <p className="text-xs text-[#666666] leading-relaxed">
          The page or route you requested is not available in this deployment for Protocol AURA-2026-ONC.
        </p>
        <Link
          href="/"
          className="w-full bg-[#005670] hover:bg-[#00A8B5] text-white text-xs font-semibold py-2.5 px-3 rounded-[2px] transition-colors block text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#005670]"
        >
          Return to overview
        </Link>
      </div>
    </div>
  );
}