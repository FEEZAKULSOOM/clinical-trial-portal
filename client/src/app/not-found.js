import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917] flex items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white border border-[#E8E0D4] p-6 sm:p-8 text-center space-y-4 rounded-[2px] shadow-sm">
        <span className="text-[10px] font-mono font-bold text-[#D96538] uppercase tracking-wider bg-[#D96538]/10 px-2 py-0.5 rounded-[2px]">
          HTTP 404 • Route Not Found
        </span>
        <h1 className="text-base font-bold text-[#1C1917] uppercase tracking-tight font-mono">
          Requested Clinical Path Unavailable
        </h1>
        <p className="text-xs text-[#9E9484] leading-relaxed">
          The page or protocol endpoint you requested does not exist in this deployment.
        </p>
        <Link
          href="/"
          className="w-full bg-[#1C1917] hover:bg-[#D96538] text-white text-xs font-semibold py-2.5 px-3 rounded-[2px] transition-colors block text-center uppercase tracking-wider"
        >
          Return to Protocol Home
        </Link>
      </div>
    </div>
  );
}