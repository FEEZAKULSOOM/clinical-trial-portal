'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { label: 'Protocols', href: '/protocols' },
    { label: 'Scanner', href: '/scanner' },
    { label: 'Technology', href: '/technology' },
  ];

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-1.5 shrink-0">
            <span className="font-extrabold text-base sm:text-lg tracking-tight text-[#0B192C]">
              ACU<span className="text-[#FF6B4A]">MATCH</span>
            </span>
          </Link>

          {/* Center Links (Retained exactly for md+ desktop screens) */}
          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold transition-colors ${
                  pathname === link.href ? 'text-[#FF6B4A]' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/schedule"
              className="hidden sm:inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#FF6B4A] text-[#FF6B4A] hover:bg-orange-50 transition-colors"
            >
              Schedule a Demo
            </Link>

            <Link
              href="/scanner"
              className="inline-flex items-center justify-center px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-[#0B192C] text-white hover:bg-slate-800 transition-colors"
            >
              Terminal &rarr;
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation (Visible strictly on small screens < md) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-2.5 flex items-center justify-around shadow-lg">
        {navLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center text-xs font-medium transition-colors ${
                active ? 'text-[#FF6B4A] font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}