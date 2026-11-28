import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'MakeYourLeads | High-Volume B2B & Google Maps Lead Scraping Platform',
  description: 'Scrape verified business contacts, mobile numbers, and emails from Google Maps and LinkedIn in bulk with zero limits. Built for sales and calling teams.',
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
    <html lang="en">
      <head>
        <link rel="icon" href="/iconlogo.png" />
      </head>
      <body className="bg-[#0b0f17] text-slate-100 antialiased min-h-screen selection:bg-sky-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
