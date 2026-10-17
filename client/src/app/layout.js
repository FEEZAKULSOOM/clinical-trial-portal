import './globals.css';

export const metadata = {
  metadataBase: new URL('https://clinical-trial-sourcing.org'),
  title: {
    default: 'AcuMatch | Clinical Trial Patient Sourcing & Protocol Intelligence',
    template: '%s | AcuMatch'
  },
  description: 'AI-assisted medical record scanner and automated cohort recruitment platform matching candidate EHR profiles with open pharma study protocols.',
  keywords: [
    'Clinical Trial Matching',
    'EHR Medical Record Parser',
    'Pharma Patient Recruitment',
    'Cohort Discovery Engine',
    'Clinical Protocol Analytics'
  ],
  authors: [{ name: 'Clinical Intelligence Systems Group' }],
  openGraph: {
    title: 'AcuMatch - Clinical Trial Patient Sourcing & Protocol Matching',
    description: 'Precision patient discovery and automated eligibility scoring for oncology, cardiology, and rare disease trials.',
    url: 'https://clinical-trial-sourcing.org',
    siteName: 'AcuMatch Clinical Portal',
    locale: 'en_US',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-slate-950 font-sans selection:bg-clinical-teal/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}