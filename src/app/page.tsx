import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  MapPin,
  Linkedin,
  ShieldCheck,
  Download,
  ArrowRight,
  Check,
  FileSpreadsheet,
  Filter,
  Zap,
  PhoneCall,
} from 'lucide-react';
import { CREDIT_PLANS } from '@/lib/creditPlans';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0B132B] flex flex-col">
      {/* Architectural Top Bar */}
      <header className="sticky top-0 z-50 bg-[#FAFBFD]/90 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image
              src="/fulllogo.png"
              alt="MakeYourLeads"
              width={185}
              height={42}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-semibold text-slate-600">
            <a href="#capabilities" className="hover:text-[#0B132B] transition">
              Capabilities
            </a>
            <a href="#workflow" className="hover:text-[#0B132B] transition">
              Workflow
            </a>
            <a href="#pricing" className="hover:text-[#0B132B] transition">
              Pricing
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="text-[13px] font-semibold text-slate-700 hover:text-[#0B132B] px-3.5 py-2 rounded-md hover:bg-slate-100 transition"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="text-[13px] font-semibold bg-[#0B132B] hover:bg-slate-800 text-white px-4 py-2 rounded-md transition flex items-center gap-1.5"
            >
              <span>Start free</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Asymmetric Split Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              <span>Outbound Data Engine • Maps &amp; LinkedIn</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-extrabold text-[#0B132B] tracking-tight leading-[1.06]">
              Direct phone numbers &amp; decision makers,{' '}
              <span className="text-blue-600">minus the noise.</span>
            </h1>

            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Extract verified business phone numbers from Google Maps and decision-maker contacts from LinkedIn directly into a clean CRM. Real-time duplicate skipping guarantees you never pay twice for the same lead.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Link
                href="/signup"
                className="px-5 py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-sm"
              >
                <span>Create Free Account (50 Credits)</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href="/makeyourleads-extension.zip"
                download
                className="px-5 py-3 rounded-md bg-white hover:bg-slate-50 text-[#0B132B] border border-slate-300 font-semibold text-sm transition flex items-center justify-center gap-2"
              >
                <Download className="h-4 w-4 text-emerald-600" />
                <span>Download Extension</span>
              </a>
            </div>

            {/* Crisp Key Figures Strip */}
            <div className="pt-6 border-t border-slate-200 grid grid-cols-3 gap-6 max-w-lg">
              <div>
                <div className="font-mono text-xl font-bold text-[#0B132B]">100%</div>
                <div className="text-xs text-slate-500 mt-0.5">Verified contact only</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-emerald-700">₹0</div>
                <div className="text-xs text-slate-500 mt-0.5">Duplicate lead cost</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold text-blue-700">₹1.50</div>
                <div className="text-xs text-slate-500 mt-0.5">Custom rate / lead</div>
              </div>
            </div>
          </div>

          {/* Right Live Product Preview Window */}
          <div className="lg:col-span-6">
            <div className="rounded-lg border border-slate-200 bg-[#FAFBFD] shadow-sm overflow-hidden">
              {/* Mock Browser Chrome */}
              <div className="bg-slate-100 border-b border-slate-200 px-4 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                </div>
                <span className="font-mono text-[11px] text-slate-500">app.makeyourleads / crm</span>
                <span className="text-[10px] font-mono font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  ● SYNCED
                </span>
              </div>

              {/* Inner Preview Content */}
              <div className="p-4 space-y-3 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <div className="text-xs font-bold text-[#0B132B]">Query: &quot;SaaS Founders in Pune&quot;</div>
                    <div className="text-[11px] text-slate-500">14 duplicates skipped free • 20 fresh leads saved</div>
                  </div>
                  <div className="px-2.5 py-1 rounded bg-blue-50 border border-blue-200 text-blue-700 font-mono text-[11px] font-semibold">
                    CSV Ready
                  </div>
                </div>

                {/* Preview Table Rows */}
                <div className="divide-y divide-slate-100 text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[10px] font-semibold">
                        MAPS
                      </span>
                      <div className="truncate">
                        <div className="font-semibold text-[#0B132B] truncate">Apex Cloud Solutions Pvt Ltd</div>
                        <div className="text-[11px] text-slate-400 truncate">Baner High Street, Pune</div>
                      </div>
                    </div>
                    <div className="font-mono font-semibold text-emerald-700 flex items-center gap-1 whitespace-nowrap">
                      <PhoneCall className="h-3 w-3" />
                      <span>+91 98230 44120</span>
                    </div>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-mono text-[10px] font-semibold">
                        IN
                      </span>
                      <div className="truncate">
                        <div className="font-semibold text-[#0B132B] truncate">Rohan Deshmukh • Founder</div>
                        <div className="text-[11px] text-slate-400 truncate">rohan@finflow.io</div>
                      </div>
                    </div>
                    <div className="font-mono font-semibold text-emerald-700 flex items-center gap-1 whitespace-nowrap">
                      <PhoneCall className="h-3 w-3" />
                      <span>+91 97654 11890</span>
                    </div>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[10px] font-semibold">
                        MAPS
                      </span>
                      <div className="truncate">
                        <div className="font-semibold text-[#0B132B] truncate">ScaleOps Digital Studio</div>
                        <div className="text-[11px] text-slate-400 truncate">Kharadi IT Park, Pune</div>
                      </div>
                    </div>
                    <div className="font-mono font-semibold text-emerald-700 flex items-center gap-1 whitespace-nowrap">
                      <PhoneCall className="h-3 w-3" />
                      <span>+91 88882 90412</span>
                    </div>
                  </div>

                  <div className="py-2.5 flex items-center justify-between gap-3 opacity-60">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200 font-mono text-[10px] font-semibold">
                        SKIP
                      </span>
                      <div className="truncate">
                        <div className="font-medium text-slate-600 line-through truncate">Vortex Media Agency</div>
                        <div className="text-[10px] text-slate-400">Already in your CRM • 0 Credits charged</div>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      BYPASSED
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Capabilities Grid */}
      <section id="capabilities" className="py-20 bg-[#FAFBFD] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
                PLATFORM CAPABILITIES
              </div>
              <h2 className="font-display text-3xl font-extrabold text-[#0B132B] tracking-tight">
                Engineered for outbound precision.
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Built to replace brittle scripts and overpriced monthly seat licenses with clean, pay-per-verified-lead extraction.
            </p>
          </div>

          <div className="border border-slate-200 rounded-lg bg-white overflow-hidden divide-y divide-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              <div className="p-7">
                <div className="w-9 h-9 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
                  <MapPin className="h-4 w-4 text-emerald-700" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-2">Deep Maps Extraction</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Scrolls search feeds to the very bottom, inspects detail panels automatically when phone numbers are hidden, and strips link artifacts.
                </p>
              </div>

              <div className="p-7">
                <div className="w-9 h-9 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center mb-4">
                  <Linkedin className="h-4 w-4 text-blue-700" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-2">LinkedIn Decision Makers</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Targets founders, directors, and managers across pages. Skips empty profiles automatically so you only keep reachable contacts.
                </p>
              </div>

              <div className="p-7">
                <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center mb-4">
                  <ShieldCheck className="h-4 w-4 text-[#0B132B]" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-2">Real-Time Deduplication</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Checks your saved CRM in real time while scraping. Previously saved leads are bypassed so you collect fresh leads without double charges.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-slate-200">
              <div className="p-7">
                <div className="w-9 h-9 rounded-md bg-blue-50 border border-blue-200 flex items-center justify-center mb-4">
                  <Filter className="h-4 w-4 text-blue-700" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-2">Search &amp; Date-Range CRM</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Filter leads by channel, keyword query, or exact date window with fast 50-row pagination across thousands of records.
                </p>
              </div>

              <div className="p-7">
                <div className="w-9 h-9 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-4">
                  <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-2">Formula-Safe Excel CSV</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Pick custom columns and export filtered or date-ranged batches with safe phone formatting that preserves every digit in Excel.
                </p>
              </div>

              <div className="p-7">
                <div className="w-9 h-9 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center mb-4">
                  <Zap className="h-4 w-4 text-[#0B132B]" />
                </div>
                <h3 className="font-display text-base font-bold text-[#0B132B] mb-2">Non-Expiring Credits</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  No recurring seat fees. Purchase a standard pack or top up any custom lead count at ₹1.50/lead via Razorpay.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Workflow Pipeline */}
      <section id="workflow" className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="mb-10">
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
              HOW IT WORKS
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B132B]">
              Three steps from browser search to dialer sheet
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-lg border border-slate-200 bg-[#FAFBFD]">
              <div className="font-mono text-xs font-bold text-blue-600 mb-3">01 / INSTALL</div>
              <h3 className="font-display text-base font-bold text-[#0B132B] mb-1.5">Link Chrome Extension</h3>
              <p className="text-sm text-slate-600">
                Download the extension bundle, load it in Chrome, and connect your MakeYourLeads email in seconds.
              </p>
            </div>
            <div className="p-6 rounded-lg border border-slate-200 bg-[#FAFBFD]">
              <div className="font-mono text-xs font-bold text-blue-600 mb-3">02 / EXTRACT</div>
              <h3 className="font-display text-base font-bold text-[#0B132B] mb-1.5">Run on Maps or LinkedIn</h3>
              <p className="text-sm text-slate-600">
                Run any search query, set your target count, and let the extractor gather verified contacts while skipping saved duplicates.
              </p>
            </div>
            <div className="p-6 rounded-lg border border-slate-200 bg-[#FAFBFD]">
              <div className="font-mono text-xs font-bold text-blue-600 mb-3">03 / EXPORT</div>
              <h3 className="font-display text-base font-bold text-[#0B132B] mb-1.5">Filter &amp; Export CSV</h3>
              <p className="text-sm text-slate-600">
                Review leads in your cloud workspace, filter by date or query, and export spreadsheet-ready CSV files.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-[#FAFBFD]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <div className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
                PRICING
              </div>
              <h2 className="font-display text-3xl font-extrabold text-[#0B132B] tracking-tight">
                Simple, pay-as-you-go credits.
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              1 Credit = 1 Verified Lead saved. Need a custom amount? Top up any quantity inside your dashboard at ₹1.50/lead.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CREDIT_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`rounded-lg p-7 border bg-white flex flex-col justify-between ${
                  plan.popular
                    ? 'border-[#0B132B] ring-1 ring-[#0B132B] shadow-md relative'
                    : 'border-slate-200'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-6 bg-blue-600 text-white font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded">
                    Most Popular
                  </span>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0B132B]">{plan.name}</span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                      {plan.badge}
                    </span>
                  </div>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="font-mono text-4xl font-extrabold text-[#0B132B]">
                      ₹{plan.priceInr.toLocaleString()}
                    </span>
                    <span className="text-xs text-slate-500">one-time</span>
                  </div>

                  <div className="mt-1.5 font-mono text-sm font-semibold text-blue-700">
                    {plan.credits.toLocaleString()} Verified Leads
                  </div>

                  <ul className="mt-6 pt-6 border-t border-slate-100 space-y-2.5 text-sm text-slate-600">
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span>Google Maps &amp; LinkedIn extraction</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span>Zero duplicate credit charges</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      <span>Credits never expire</span>
                    </li>
                  </ul>
                </div>

                <Link
                  href="/signup"
                  className={`mt-8 w-full py-2.5 rounded-md text-sm font-semibold text-center transition block ${
                    plan.popular
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-[#0B132B] hover:bg-slate-800 text-white'
                  }`}
                >
                  Get {plan.credits.toLocaleString()} Credits
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <Image src="/iconlogo.png" alt="MakeYourLeads" width={22} height={22} className="rounded" />
            <span className="font-semibold text-[#0B132B]">MakeYourLeads</span>
            <span>• © {new Date().getFullYear()} All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6 font-medium">
            <Link href="/login" className="hover:text-[#0B132B]">
              Sign in
            </Link>
            <Link href="/signup" className="hover:text-[#0B132B]">
              Create account
            </Link>
            <a href="/makeyourleads-extension.zip" download className="hover:text-[#0B132B]">
              Download extension
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
