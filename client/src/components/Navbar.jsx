'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Home, Cpu, Mail } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  const mobileNavLinks = [
    { label: 'Overview', href: '/', icon: Home },
    { label: 'Platform & DPAI', href: '/technology', icon: Cpu },
    { label: 'Sponsor Intake', href: '/contact', icon: Mail },
  ];

  return (
    <>
      {/* Top Header - Restored Exact Original Desktop Layout */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4">
          
          {/* Left: CRIO-style Bold Brand Logo */}
          <div className="flex items-center gap-6 sm:gap-10">
            <Link href="/" className="flex items-center gap-1 text-xl sm:text-2xl font-black tracking-tight text-[#0B192C]">
              <span>ACU</span>
              <span className="text-[#0066CC]">MATCH</span>
              <span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-[#FF6B4A]"></span>
            </Link>

            {/* Corporate Navigation Links (Exact Original) */}
            <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-700">
              <Link 
                href="/" 
                className={`transition hover:text-[#0066CC] ${pathname === '/' ? 'text-[#0066CC]' : ''}`}
              >
                Overview
              </Link>
             
              <Link 
                href="/technology" 
                className={`transition hover:text-[#0066CC] ${pathname === '/technology' ? 'text-[#0066CC]' : ''}`}
              >
                Platform & DPAI
              </Link>
              <Link 
                href="/contact" 
                className={`transition hover:text-[#0066CC] ${pathname === '/contact' ? 'text-[#0066CC]' : ''}`}
              >
                Sponsor Intake
              </Link>
            </nav>
          </div>

          {/* Right Action Cluster */}
          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border-2 border-[#FF6B4A] bg-white px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-bold text-[#FF6B4A] shadow-xs transition hover:bg-[#FF6B4A] hover:text-white"
            >
              <span>Schedule a Demo</span>
            </Link>

            <Link
              href="/scanner"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-3 sm:px-4 py-1.5 sm:py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E293B]"
            >
              <span>Terminal</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Visible only on screens < lg) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-lg border-t border-slate-200 px-4 py-2 flex items-center justify-around shadow-lg">
        {mobileNavLinks.map((item) => {
          const active = pathname === item.href;
          const IconComponent = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center py-1 text-[11px] font-semibold transition-colors ${
                active ? 'text-[#0066CC] font-bold' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <IconComponent className={`h-4 w-4 mb-0.5 ${active ? 'text-[#0066CC]' : 'text-slate-400'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}