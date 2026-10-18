export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-8 px-6 text-xs text-slate-600">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-extrabold text-[#0B192C] text-sm">ACUMATCH</span>
          <span className="text-slate-300">|</span>
          <span>Clinical Research Operations & Protocol Matching</span>
        </div>
        <div className="flex items-center gap-6 font-medium text-slate-500">
          <a href="#" className="hover:text-slate-900 transition">Privacy Policy</a>
          <a href="#" className="hover:text-slate-900 transition">Terms of Service</a>
          <a href="#" className="hover:text-slate-900 transition">HIPAA Safeguards</a>
        </div>
        <p className="text-slate-400">© 2026 AcuMatch Systems, Inc. All rights reserved.</p>
      </div>
    </footer>
  );
}