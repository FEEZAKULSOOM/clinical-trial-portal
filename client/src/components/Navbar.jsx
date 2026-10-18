'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Globe, ChevronDown, ArrowRight } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        
        {/* Left: CRIO-style Bold Brand Logo */}
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center gap-1 text-2xl font-black tracking-tight text-[#0B192C]">
            <span>ACU</span>
            <span className="text-[#0066CC]">MATCH</span>
            <span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-[#FF6B4A]"></span>
          </Link>

          {/* Corporate Navigation Links */}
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
        <div className="flex items-center gap-4">

          <Link
            href="/contact"
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#FF6B4A] bg-white px-4 py-2 text-xs font-bold text-[#FF6B4A] shadow-xs transition hover:bg-[#FF6B4A] hover:text-white"
          >
            <span>Schedule a Demo</span>
          </Link>

          <Link
            href="/scanner"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E293B]"
          >
            <span>Terminal</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

      </div>
    </header>
  );
}