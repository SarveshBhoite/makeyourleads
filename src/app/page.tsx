'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  Download,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Database,
  Search,
  Zap,
  Globe2,
  Users2,
  PhoneCall,
  Check,
  TrendingUp,
} from 'lucide-react';

export default function LandingPage() {
  const [leadTarget, setLeadTarget] = useState(250);

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 overflow-x-hidden">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-[#0b0f17]/80 border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/fulllogo.png"
              alt="MakeYourLeads Logo"
              width={220}
              height={50}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition">Features</a>
            <a href="#how-it-works" className="hover:text-white transition">How It Works</a>
            <a href="#extension" className="hover:text-white transition">Chrome Extension</a>
            <a href="#pricing" className="hover:text-white transition">Pricing & Credits</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white text-sm font-bold shadow-lg shadow-sky-500/20 transition cursor-pointer flex items-center gap-1.5"
            >
              Start Free Trial <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 pb-24 md:pt-28 md:pb-36 px-4 sm:px-6 max-w-7xl mx-auto text-center">
        {/* Glow Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-sky-500/20 to-blue-600/20 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-semibold mb-8">
          <Sparkles className="h-3.5 w-3.5" /> High-Volume B2B Lead Scraping Reimagined
        </div>

        <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-white max-w-5xl mx-auto leading-[1.12]">
          Scrape Verified Leads from{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-400">
            Google Maps & LinkedIn
          </span>{' '}
          Without Limits.
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto font-normal leading-relaxed">
          Extract verified mobile numbers, names, websites, and emails in bulk. Bypass the 60-result ceiling with our smart Chrome Extension, sync directly to your private CRM, and download clean Excel files ready for your calling team.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-base shadow-xl shadow-sky-500/25 transition cursor-pointer flex items-center justify-center gap-2"
          >
            Claim 50 Free Leads Today <ArrowRight className="h-5 w-5" />
          </Link>
          <a
            href="#extension"
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-bold text-base border border-slate-700/80 transition flex items-center justify-center gap-2"
          >
            <Download className="h-5 w-5 text-sky-400" /> Download Chrome Extension
          </a>
        </div>

        <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-500 font-medium">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Zero API Bills
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Verified Mobile Numbers Only
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Clean Excel Formatting
          </span>
        </div>

        {/* Hero Interactive Preview Card */}
        <div className="mt-16 p-2 rounded-3xl bg-gradient-to-b from-slate-800/80 to-slate-900/40 border border-slate-800 shadow-2xl max-w-5xl mx-auto">
          <div className="bg-[#0f172a] rounded-[22px] p-6 text-left border border-slate-800/80">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-slate-800 gap-4">
              <div>
                <span className="text-xs uppercase tracking-wider font-bold text-sky-400">Live Scraper Engine</span>
                <h3 className="text-xl font-bold text-white mt-1">Multi-Channel Data Extraction Engine</h3>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
                  ● 1 Lead = 1 Credit
                </span>
                <span className="px-3 py-1 rounded-lg bg-sky-500/10 text-sky-400 text-xs font-semibold border border-sky-500/30">
                  Continuous Auto-Scroll
                </span>
              </div>
            </div>

            {/* Table Sample */}
            <div className="overflow-x-auto mt-6">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="text-[11px] uppercase tracking-wider text-slate-500 bg-slate-900/60 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Channel</th>
                    <th className="py-3 px-4">Name / Business</th>
                    <th className="py-3 px-4">Phone / WhatsApp</th>
                    <th className="py-3 px-4">Email / Contact</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Search Query</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-medium">
                  <tr className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4"><span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">📍 Google Maps</span></td>
                    <td className="py-3.5 px-4 font-bold text-white">Demyto - Car Service Center</td>
                    <td className="py-3.5 px-4 font-mono text-sky-400 font-semibold">+91 91300 27205</td>
                    <td className="py-3.5 px-4 text-slate-400">contact@demyto.com</td>
                    <td className="py-3.5 px-4 text-slate-400">Wakad, Pune</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">"service center in pune"</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4"><span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold border border-blue-500/20">💼 LinkedIn</span></td>
                    <td className="py-3.5 px-4 font-bold text-white">Atharva Patharkar</td>
                    <td className="py-3.5 px-4 font-mono text-sky-400 font-semibold">+91 94204 67377</td>
                    <td className="py-3.5 px-4 text-slate-400">atharvapatharkar6@gmail.com</td>
                    <td className="py-3.5 px-4 text-slate-400">Pimpri Chinchwad</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">"developer in pune"</td>
                  </tr>
                  <tr className="hover:bg-slate-800/30 transition">
                    <td className="py-3.5 px-4"><span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/20">📍 Google Maps</span></td>
                    <td className="py-3.5 px-4 font-bold text-white">Maruti Suzuki Service Point</td>
                    <td className="py-3.5 px-4 font-mono text-sky-400 font-semibold">+91 96899 01459</td>
                    <td className="py-3.5 px-4 text-slate-400">support@marutisuzuki.com</td>
                    <td className="py-3.5 px-4 text-slate-400">Baner, Pune</td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">"service center in pune"</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-24 border-t border-slate-800/80 bg-[#0d131f]/50 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Built for Sales, Calling, and Marketing Teams
            </h2>
            <p className="mt-4 text-base text-slate-400">
              Stop wasting hours manually opening listings and copying phone numbers into spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-[#0f172a] border border-slate-800 hover:border-sky-500/40 transition">
              <div className="h-12 w-12 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 mb-6">
                <Globe2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Google Maps Infinite Extractor</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Break free from the official 60-result barrier. Our extension continuously scrolls the live Google Maps sidebar to extract 100, 250, 500+ businesses with verified mobile numbers and ratings.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#0f172a] border border-slate-800 hover:border-blue-500/40 transition">
              <div className="h-12 w-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-6">
                <Users2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">LinkedIn Contact Inspector</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Seamlessly extracts decision makers, names, titles, and opens the Contact Info modal to grab phone numbers and verified emails. Strictly ignores mutual connections to protect data accuracy.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-[#0f172a] border border-slate-800 hover:border-emerald-500/40 transition">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-6">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Strict Contact Verification</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                We never charge credits for empty data. If a listing or profile doesn't have a contact phone number or email, it is automatically discarded. You only pay for actionable calling data.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Chrome Extension Download Section */}
      <section id="extension" className="py-24 border-t border-slate-800/80 px-4 sm:px-6 max-w-7xl mx-auto">
        <div className="rounded-3xl p-8 sm:p-14 bg-gradient-to-r from-sky-950/40 via-slate-900 to-blue-950/40 border border-slate-800 relative overflow-hidden">
          <div className="max-w-2xl">
            <span className="px-3 py-1 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-bold uppercase tracking-wider">
              Client Chrome Extension
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4">
              Download the MakeYourLeads Extractor
            </h2>
            <p className="mt-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              Install our lightweight Chrome Extension, link your MakeYourLeads account email, and start scraping right inside your regular browser tabs on Google Maps and LinkedIn.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href="/makeyourleads-extension.zip"
                download
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-sky-500/20 transition flex items-center gap-2"
              >
                <Download className="h-4 w-4" /> Download Extension (.ZIP)
              </a>
              <Link
                href="/signup"
                className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm border border-slate-700 transition"
              >
                Create Account for Credits
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing / Credit System */}
      <section id="pricing" className="py-24 border-t border-slate-800/80 bg-[#0d131f]/50 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center">
          <span className="text-xs uppercase font-bold text-sky-400 tracking-wider">Simple & Transparent</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">
            Pay Only For Valid Leads You Extract
          </h2>
          <p className="mt-3 text-slate-400 text-sm max-w-xl mx-auto">
            1 Valid Lead with Verified Contact = 1 Credit consumed. No hidden fees or recurring traps.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-5xl mx-auto text-left">
            {/* Starter */}
            <div className="p-8 rounded-3xl bg-[#0f172a] border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Starter Pack</h3>
                <p className="text-xs text-slate-400 mt-1">For targeted campaigns and fast launches</p>
                <div className="text-3xl font-extrabold text-white mt-4">₹999 <span className="text-xs font-normal text-slate-400">/ top-up</span></div>
                <div className="text-xs text-emerald-400 font-semibold mt-1">700 Verified Contact Leads</div>

                <ul className="mt-6 space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> 700 Verified Phone/Email Leads</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> ₹1.42 per verified contact</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Google Maps & LinkedIn Engine</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Clean Excel / CSV 1-Click Export</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-emerald-400" /> Zero expiration on credits</li>
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs text-center transition"
              >
                Get Started
              </Link>
            </div>

            {/* Growth */}
            <div className="p-8 rounded-3xl bg-gradient-to-b from-sky-950/40 to-slate-900 border-2 border-sky-500/80 relative flex flex-col justify-between shadow-xl shadow-sky-500/10">
              <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-gradient-to-r from-sky-500 to-blue-600 text-white text-[10px] font-bold uppercase tracking-wider">
                Most Popular
              </span>
              <div>
                <h3 className="text-lg font-bold text-white">Growth Calling Pack</h3>
                <p className="text-xs text-slate-400 mt-1">For active telecallers and sales reps</p>
                <div className="text-3xl font-extrabold text-white mt-4">₹2,999 <span className="text-xs font-normal text-slate-400">/ top-up</span></div>
                <div className="text-xs text-sky-400 font-semibold mt-1">2,500 Verified Contact Leads</div>

                <ul className="mt-6 space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> 2,500 Verified Phone/Email Leads</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> ₹1.20 per verified contact</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> Unlimited Multi-Page Auto-Scroll</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> Query Tracking & Lead CRM</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> WhatsApp Direct Link Format</li>
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs text-center transition shadow-md shadow-sky-500/20"
              >
                Get Growth Pack
              </Link>
            </div>

            {/* Agency */}
            <div className="p-8 rounded-3xl bg-[#0f172a] border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Agency Scale</h3>
                <p className="text-xs text-slate-400 mt-1">For high-volume marketing agencies</p>
                <div className="text-3xl font-extrabold text-white mt-4">₹7,999 <span className="text-xs font-normal text-slate-400">/ top-up</span></div>
                <div className="text-xs text-emerald-400 font-semibold mt-1">10,000 Verified Contact Leads</div>

                <ul className="mt-6 space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> 10,000 Verified Leads</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> ₹0.80 per verified contact</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> Priority Extraction Throttling</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> Custom Admin Top-up Control</li>
                  <li className="flex items-center gap-2"><Check className="h-4 w-4 text-sky-400" /> Dedicated Account Manager</li>
                </ul>
              </div>
              <Link
                href="/signup"
                className="mt-8 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs text-center transition"
              >
                Get Agency Pack
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-12 px-4 sm:px-6 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-500">
        <div className="flex items-center gap-3">
          <Image
            src="/fulllogo.png"
            alt="MakeYourLeads Logo"
            width={160}
            height={40}
            className="h-7 w-auto object-contain grayscale hover:grayscale-0 transition"
          />
          <span>© 2026 MakeYourLeads. All rights reserved.</span>
        </div>

        <div className="flex items-center gap-6">
          <a href="#features" className="hover:text-slate-300">Features</a>
          <a href="#pricing" className="hover:text-slate-300">Credits</a>
          <Link href="/login" className="hover:text-slate-300">Dashboard</Link>
        </div>
      </footer>
    </div>
  );
}
