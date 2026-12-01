import type { Metadata } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, '') || 'https://makeyourleads-ten.vercel.app'),
  title: 'MakeYourLeads | Google Maps & LinkedIn B2B Lead Scraper Chrome Extension',
  description:
    'Extract verified business phone numbers, WhatsApp contacts, and decision-maker emails from Google Maps and LinkedIn. Real-time duplicate protection and 1-click Excel CSV export.',
  keywords: [
    'google maps scraper',
    'google maps lead extractor',
    'linkedin lead extractor',
    'b2b lead generation',
    'phone number scraper chrome extension',
    'makeyourleads',
  ],
  openGraph: {
    title: 'MakeYourLeads | Google Maps & LinkedIn B2B Lead Scraper',
    description:
      'Extract verified business phone numbers and decision-maker contacts from Google Maps and LinkedIn with zero duplicate charges.',
    siteName: 'MakeYourLeads',
    type: 'website',
    images: ['/fulllogo.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MakeYourLeads | Google Maps & LinkedIn B2B Lead Scraper',
    description:
      'Extract verified business phone numbers and decision-maker contacts from Google Maps and LinkedIn.',
    images: ['/fulllogo.png'],
  },
  verification: {
    google: '6i8F12LDXBA329d1AYzT23z00gAL_N3DKNgG57l3xaE',
  },
  icons: {
    icon: '/iconlogo.png',
    shortcut: '/iconlogo.png',
    apple: '/iconlogo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${bricolage.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}>
      <head>
        <link rel="icon" href="/iconlogo.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              name: 'MakeYourLeads',
              url: 'https://makeyourleads-ten.vercel.app',
              logo: 'https://makeyourleads-ten.vercel.app/iconlogo.png',
              image: 'https://makeyourleads-ten.vercel.app/fulllogo.png',
              sameAs: ['https://www.elevate05.com/'],
            }),
          }}
        />
      </head>
      <body className="bg-[#FAFBFD] text-[#0B132B] font-sans antialiased min-h-screen selection:bg-blue-600 selection:text-white">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
