import './globals.css';

export const metadata = {
  metadataBase: new URL('https://clinical-trial-sourcing.org'),
  title: {
    default: 'AcuMatch | Clinical Trial Protocol Intelligence & Patient Sourcing',
    template: '%s | AcuMatch Intelligence'
  },
  description: 'AI-assisted medical record scanner and automated cohort recruitment platform evaluating candidate EHR profiles against pharma study criteria.',
  authors: [{ name: 'Clinical Intelligence Systems Group' }],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link 
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" 
          rel="stylesheet" 
        />
      </head>
      <body className="min-h-screen bg-[#F7F9FB] text-slate-800 antialiased selection:bg-teal-100 selection:text-teal-900">
        {children}
      </body>
    </html>
  );
}