import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Check, Calculator, ArrowRight } from 'lucide-react';
import { CREDIT_PLANS } from '@/lib/creditPlans';

export const metadata: Metadata = {
  title: 'Pricing & Custom Lead Credits | MakeYourLeads',
  description:
    'Transparent pay-as-you-go pricing for Google Maps & LinkedIn lead extraction. Start with 50 free credits, choose a credit pack from ₹999, or top up custom leads at ₹1.50/lead.',
  keywords: [
    'makeyourleads pricing',
    'google maps scraper pricing',
    'b2b leads cost india',
    'pay as you go lead scraper',
  ],
};

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0B132B] flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <Image src="/fulllogo.png" alt="MakeYourLeads" width={165} height={36} className="h-8 w-auto object-contain" />
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-xs font-semibold text-slate-600 hover:text-[#0B132B]">
              Sign in
            </Link>
            <Link href="/signup" className="px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold">
              Start Free (50 Credits)
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 flex-1 w-full space-y-12">
        <div className="text-center max-w-2xl mx-auto">
          <div className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
            PAY-AS-YOU-GO PRICING
          </div>
          <h1 className="font-display text-4xl font-extrabold text-[#0B132B] tracking-tight">
            Simple credits that never expire.
          </h1>
          <p className="text-sm text-slate-600 mt-3">
            1 Credit = 1 Verified Lead with Phone or Email. Zero monthly subscriptions, zero duplicate charges.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {CREDIT_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-lg p-7 border bg-white flex flex-col justify-between ${
                plan.popular ? 'border-[#0B132B] ring-1 ring-[#0B132B] shadow-md relative' : 'border-slate-200'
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
                  <span className="font-mono text-4xl font-extrabold text-[#0B132B]">₹{plan.priceInr.toLocaleString()}</span>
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
                  plan.popular ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-[#0B132B] hover:bg-slate-800 text-white'
                }`}
              >
                Get {plan.credits.toLocaleString()} Credits
              </Link>
            </div>
          ))}
        </div>

        {/* Custom Top-Up Callout */}
        <div className="bg-white border border-slate-200 rounded-lg p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-blue-600">
              <Calculator className="h-4 w-4" />
              <span>CUSTOM LEAD TOP-UP</span>
            </div>
            <h2 className="font-display text-xl font-extrabold text-[#0B132B]">
              Need an exact number of leads? Top up at ₹1.50 / Lead.
            </h2>
            <p className="text-xs text-slate-600">
              Inside your dashboard, switch to <strong>Custom Amount</strong> to buy any quantity starting from 100 credits via UPI, Cards, or NetBanking.
            </p>
          </div>
          <Link
            href="/signup"
            className="px-5 py-2.5 rounded-md bg-[#0B132B] hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap"
          >
            <span>Start with 50 Free Credits</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </main>
    </div>
  );
}
