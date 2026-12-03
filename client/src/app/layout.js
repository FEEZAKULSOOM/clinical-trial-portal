import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Footer from "@/components/Footer";
import TitleSync from "@/components/TitleSync";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata = {
  title: {
    default: "AURA Clinical Intelligence · Clinical Trial Screening & Cohort Operations",
    template: "%s · AURA Clinical Intelligence",
  },
  description:
    "Clinical trial candidate screening, investigator review, cohort management, and audit records for Protocol AURA-2026-ONC.",
  icons: {
    icon: [
      { url: "/aura-icon.png?v=4", type: "image/png" },
    ],
    shortcut: "/aura-icon.png?v=4",
    apple: "/aura-icon.png?v=4",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-[#F4F9FA] text-[#0F2942] antialiased">
        <TitleSync />
        <div className="flex-1 flex flex-col pt-16">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
