import './globals.css';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata = {
  title: 'AcuMatch | Clinical Protocol Intelligence & Patient Sourcing',
  description: 'AI-assisted medical record scanner evaluating candidate EHR records against pharma study criteria.',
  icons: {
    icon: '/icon.png',
    shortcut: '/icon.png',
    apple: '/icon.png',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="min-h-screen flex flex-col justify-between bg-[#0B0F17] text-slate-100 font-sans antialiased selection:bg-teal-500/30 selection:text-teal-200">
        <Navbar />
        {/* pb-20 on mobile prevents content from getting hidden behind the mobile bottom bar */}
        <main className="flex-1 flex flex-col pb-20 md:pb-0 animate-page-enter">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}