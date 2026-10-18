export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-6 sm:py-8 pb-20 md:pb-8 px-4 sm:px-6 text-xs text-slate-600">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
          <span className="font-extrabold text-[#0B192C] text-sm">ACUMATCH</span>
          <span className="text-slate-300">|</span>
          <span className="text-slate-600">Clinical Research Operations & Protocol Matching</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 font-medium text-slate-500">
          <a href="#" className="hover:text-slate-900 transition">Privacy Policy</a>
          <a href="#" className="hover:text-slate-900 transition">Terms of Service</a>
          <a href="#" className="hover:text-slate-900 transition">HIPAA Safeguards</a>
        </div>
        <p className="text-slate-400">© 2026 AcuMatch Systems, Inc. All rights reserved.</p>
      </div>
    </footer>
  );
}