import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Linkedin, CheckCircle2, Download, ArrowRight, ShieldCheck, Users, Briefcase, Target, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'LinkedIn Decision Maker Lead Extractor Chrome Extension | MakeYourLeads',
  description:
    'Scrape verified phone numbers and emails of Founders, CEOs, HR, and Managers from LinkedIn Search. Real-time duplicate protection and instant CRM sync.',
  keywords: [
    'linkedin lead extractor',
    'linkedin phone number scraper',
    'linkedin email scraper chrome extension',
    'b2b decision maker scraper',
    'linkedin search scraper',
    'sales prospecting tool india',
  ],
};

export default function LinkedInScraperPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How does MakeYourLeads extract LinkedIn contact details?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'When you run a LinkedIn People Search and click Scrape LinkedIn Decision Makers in the extension, MakeYourLeads reads the visible search cards and checks available contact-info overlays, saving only profiles that have a phone number or email.',
        },
      },
      {
        '@type': 'Question',
        name: 'Will I be charged if a LinkedIn profile has no phone or email?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No. Profiles without a verified phone number or email address are automatically skipped and never consume credits.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I export my LinkedIn leads to Excel?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. You can either download a direct CSV from the extension or save leads to your MakeYourLeads cloud dashboard and export filtered Excel-safe CSVs anytime.',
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
            <Link href="/google-maps-scraper" className="hidden sm:inline text-xs font-semibold text-slate-600 hover:text-[#0B132B]">
              Maps Scraper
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
            <Linkedin className="h-3.5 w-3.5" />
            <span>LinkedIn Decision Maker Extractor</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0B132B] tracking-tight leading-tight">
            Reach Founders, CEOs &amp; Decision Makers Directly from LinkedIn Search.
          </h1>

          <p className="text-base text-slate-600 max-w-3xl leading-relaxed">
            Run any people search on LinkedIn, set your target lead count, and let MakeYourLeads extract available phone numbers, emails, and profile URLs across pages. Our smart filter skips empty profiles and already-saved duplicates automatically so you only pay for reachable decision makers.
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

        {/* Core Features */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <Users className="h-5 w-5 text-blue-600 mb-3" />
            <h2 className="font-display text-base font-bold mb-1.5">Multi-Page Auto Pagination</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Automatically advances through LinkedIn search pages until your exact target count of fresh contacts is collected.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <ShieldCheck className="h-5 w-5 text-emerald-600 mb-3" />
            <h2 className="font-display text-base font-bold mb-1.5">Zero Duplicate Charges</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Profiles already saved in your MakeYourLeads CRM are skipped instantly before fetching contact overlays, saving time and credits.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-6">
            <CheckCircle2 className="h-5 w-5 text-[#0B132B] mb-3" />
            <h2 className="font-display text-base font-bold mb-1.5">Phone &amp; Email Verified</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Only saves candidates with a reachable phone number or email address—never wasting your credits on blank rows.
            </p>
          </div>
        </section>

        {/* Use Cases */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-extrabold text-[#0B132B]">
            Who Uses the LinkedIn Lead Extractor?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-6 flex gap-4">
              <Target className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-1">B2B SaaS &amp; Agency Founders</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Search for &quot;Founder&quot;, &quot;Marketing Head&quot;, or &quot;CEO&quot; in your target industry or city, extract their direct contact info, and sync straight to your cloud CRM for cold email or WhatsApp outreach.
                </p>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-lg p-6 flex gap-4">
              <Briefcase className="h-6 w-6 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-1">Recruiters &amp; Staffing Teams</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Quickly build candidate shortlists with phone numbers and emails from LinkedIn People Search, filter by date in your dashboard, and export clean spreadsheets.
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
              <h3 className="font-bold text-[#0B132B] mb-1">How does MakeYourLeads extract LinkedIn contact details?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                When you run a LinkedIn People Search and click &quot;Scrape LinkedIn Decision Makers&quot; in the extension, MakeYourLeads reads the visible search cards and checks available contact-info overlays, saving only profiles that have a phone number or email.
              </p>
            </div>
            <div className="pt-4">
              <h3 className="font-bold text-[#0B132B] mb-1">Will I be charged if a LinkedIn profile has no phone or email?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                No. Profiles without a verified phone number or email address are automatically skipped and never consume credits.
              </p>
            </div>
            <div className="pt-4">
              <h3 className="font-bold text-[#0B132B] mb-1">Can I export my LinkedIn leads to Excel?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Yes. You can either download a direct CSV from the extension or save leads to your MakeYourLeads cloud dashboard and export filtered Excel-safe CSVs anytime.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
