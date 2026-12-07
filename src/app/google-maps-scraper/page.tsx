import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, CheckCircle2, Download, ArrowRight, ShieldCheck, FileSpreadsheet, Building2, PhoneCall, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Google Maps Lead Scraper Chrome Extension | Extract Phone Numbers to Excel',
  description:
    'Extract verified business phone numbers, WhatsApp numbers, websites, addresses, and ratings from Google Maps in seconds. Zero duplicate charges and 1-click Excel CSV export.',
  keywords: [
    'google maps scraper',
    'google maps lead extractor',
    'google maps phone number scraper',
    'google maps chrome extension',
    'extract phone numbers from google maps to excel',
    'b2b lead generation india',
    'local business leads scraper',
  ],
};

export default function GoogleMapsScraperPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How do I extract phone numbers from Google Maps to Excel?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Create a free MakeYourLeads account, download and load our Chrome extension, search for any business category on Google Maps, and click Scrape Google Maps Leads. Once complete, save to your dashboard and click Export CSV to download an Excel-ready spreadsheet.',
        },
      },
      {
        '@type': 'Question',
        name: 'What happens if I scrape the same Google Maps query twice?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our extension checks your MakeYourLeads database in real time and skips any business already saved in your account. You are never charged credits for duplicate leads.',
        },
      },
      {
        '@type': 'Question',
        name: 'Do my purchased credits expire?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. Whether you start with 50 free trial credits, buy a credit pack, or top up a custom amount at ₹1.50/lead, your credits never expire.',
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0B132B] flex flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <Image src="/fulllogo.png" alt="MakeYourLeads" width={165} height={36} className="h-8 w-auto object-contain" />
          </Link>
          <div className="flex items-center gap-4">
            <Link href="/linkedin-scraper" className="hidden sm:inline text-xs font-semibold text-slate-600 hover:text-[#0B132B]">
              LinkedIn Scraper
            </Link>
            <Link href="/pricing" className="text-xs font-semibold text-slate-600 hover:text-[#0B132B]">
              Pricing
            </Link>
            <Link href="/signup" className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
              Start Free (50 Credits)
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-16 flex-1 space-y-16">
        {/* Hero */}
        <section className="space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
            <MapPin className="h-3.5 w-3.5" />
            <span>Google Maps Lead Extractor Chrome Extension</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0B132B] tracking-tight leading-tight">
            Extract Verified Business Phone Numbers from Google Maps to Excel in Seconds.
          </h1>

          <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
            Stop copying and pasting local business phone numbers manually. MakeYourLeads is a fast, reliable Google Maps scraper Chrome extension built for sales teams, cold callers, and marketing agencies. It automatically scrolls Google Maps search results, opens business detail panels when phone numbers are hidden, removes link artifacts, and exports clean, formula-safe Excel CSV files.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/signup"
              className="px-5 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center gap-2"
            >
              <span>Create Free Account (50 Credits)</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="/makeyourleads-extension.zip"
              download
              className="px-5 py-3 rounded-md bg-white border border-slate-300 hover:bg-slate-50 text-[#0B132B] text-sm font-semibold flex items-center gap-2"
            >
              <Download className="h-4 w-4 text-emerald-600" />
              <span>Download Chrome Extension</span>
            </a>
          </div>
        </section>

        {/* Core Advantages */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 mb-3" />
            <h2 className="font-display text-base font-bold mb-1.5">Verified Phone Numbers Only</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Automatically filters out businesses that do not list a valid phone number so your calling team never wastes time on unreachable rows.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <ShieldCheck className="h-5 w-5 text-blue-600 mb-3" />
            <h2 className="font-display text-base font-bold mb-1.5">Real-Time Duplicate Skip</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Already scraped a city or category before? The extension checks your MakeYourLeads CRM in real time and bypasses previously saved businesses at ₹0 cost.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <FileSpreadsheet className="h-5 w-5 text-[#0B132B] mb-3" />
            <h2 className="font-display text-base font-bold mb-1.5">Formula-Safe Excel CSV</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Exports Business Name, Phone / WhatsApp, Full Address, Website URL, Google Rating, and Search Query with safe formatting that preserves every digit in Excel.
            </p>
          </div>
        </section>

        {/* What Data Fields Are Extracted */}
        <section className="bg-white border border-slate-200 rounded-lg p-8 space-y-4">
          <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
            What Data Does the Google Maps Scraper Extract?
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every lead extracted by MakeYourLeads is structured cleanly into your cloud CRM and ready for WhatsApp outreach, cold calling, or CRM import:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 text-xs">
            <div className="p-4 rounded-md bg-[#FAFBFD] border border-slate-200">
              <div className="font-bold text-[#0B132B] mb-1">Business Name</div>
              <p className="text-slate-600">Clean business title with Google Maps &quot;Visited link&quot; artifacts automatically removed.</p>
            </div>
            <div className="p-4 rounded-md bg-[#FAFBFD] border border-slate-200">
              <div className="font-bold text-[#0B132B] mb-1">Phone &amp; WhatsApp Number</div>
              <p className="text-slate-600">Extracted from both listing cards and deep detail panels, formatted for 1-click WhatsApp.</p>
            </div>
            <div className="p-4 rounded-md bg-[#FAFBFD] border border-slate-200">
              <div className="font-bold text-[#0B132B] mb-1">Website URL</div>
              <p className="text-slate-600">Official business website link so your team can qualify leads before calling.</p>
            </div>
            <div className="p-4 rounded-md bg-[#FAFBFD] border border-slate-200">
              <div className="font-bold text-[#0B132B] mb-1">Full Street Address</div>
              <p className="text-slate-600">Complete locality, street, and city address for territory-based sales teams.</p>
            </div>
            <div className="p-4 rounded-md bg-[#FAFBFD] border border-slate-200">
              <div className="font-bold text-[#0B132B] mb-1">Google Star Rating</div>
              <p className="text-slate-600">Helps agencies target businesses with lower ratings who need reputation or SEO help.</p>
            </div>
            <div className="p-4 rounded-md bg-[#FAFBFD] border border-slate-200">
              <div className="font-bold text-[#0B132B] mb-1">Target Search Query</div>
              <p className="text-slate-600">Tagged with the exact keyword you searched (e.g., &quot;gyms in Pune&quot;) for easy filtering.</p>
            </div>
          </div>
        </section>

        {/* Who Uses It */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
            Built for High-Volume Local B2B Outreach
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 flex gap-4">
              <Building2 className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-1">Digital Marketing &amp; SEO Agencies</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Build targeted prospect lists of clinics, gyms, restaurants, salons, and real estate offices in any city. Filter by rating or missing websites to pitch web design, Google Ads, or local SEO services.
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-6 flex gap-4">
              <PhoneCall className="h-6 w-6 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-1">B2B Sales &amp; Telecalling Teams</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Export hundreds of verified local business phone numbers into Excel or CSV in minutes. Date-range filtering lets managers distribute fresh daily calling sheets without duplicate numbers.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* SEO FAQ */}
        <section className="bg-white border border-slate-200 rounded-lg p-8 space-y-6">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-blue-600" />
            <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="divide-y divide-slate-100 space-y-5 text-sm">
            <div className="pt-2">
              <h3 className="font-bold text-[#0B132B] mb-1">How do I extract phone numbers from Google Maps to Excel?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Create a free MakeYourLeads account, download and load our Chrome extension, search for any business category on Google Maps, and click &quot;Scrape Google Maps Leads&quot;. Once complete, save to your dashboard and click &quot;Export CSV&quot; to download an Excel-ready spreadsheet.
              </p>
            </div>
            <div className="pt-4">
              <h3 className="font-bold text-[#0B132B] mb-1">What happens if I scrape the same Google Maps query twice?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our extension checks your MakeYourLeads database in real time and skips any business already saved in your account. You are never charged credits for duplicate leads.
              </p>
            </div>
            <div className="pt-4">
              <h3 className="font-bold text-[#0B132B] mb-1">Do my purchased credits expire?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                No. Whether you start with 50 free trial credits, buy a credit pack, or top up a custom amount at ₹1.50/lead, your credits never expire.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
