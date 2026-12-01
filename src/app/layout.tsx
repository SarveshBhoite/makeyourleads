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
  title: 'MakeYourLeads | High-Volume B2B & Google Maps Lead Scraping Platform',
  description:
    'Extract verified business phone numbers, mobile contacts, and decision-maker emails from Google Maps and LinkedIn. Zero duplicate charges.',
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
      </head>
      <body className="bg-[#FAFBFD] text-[#0B132B] font-sans antialiased min-h-screen selection:bg-blue-600 selection:text-white">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
