import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0B132B] flex flex-col">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <Image src="/fulllogo.png" alt="MakeYourLeads" width={160} height={36} className="h-8 w-auto object-contain" />
          </Link>
          <Link href="/" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
            ← Back to Home
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex-1">
        <div className="bg-white border border-slate-200 rounded-lg p-8 space-y-6 text-sm text-slate-600 leading-relaxed">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#0B132B]">Terms of Service</h1>
            <p className="text-xs font-mono text-slate-400 mt-1">Last updated: December 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">1. Acceptance of Terms</h2>
            <p>
              By creating an account or using the MakeYourLeads web platform and Chrome extension, you agree to these Terms of Service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">2. Credits &amp; Usage</h2>
            <p>
              MakeYourLeads operates on a pay-as-you-go credit model where 1 Credit equals 1 verified lead saved to your CRM or exported. Credits do not expire. Duplicate leads already stored in your account are skipped free of charge.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">3. Acceptable Use</h2>
            <p>
              You are responsible for ensuring that your use of extracted business contact information complies with applicable local laws, telemarketing regulations, and anti-spam rules. Account sharing or automated abuse of the platform may result in account suspension.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">4. Support</h2>
            <p>
              For questions regarding these terms, email{' '}
              <a href="mailto:makeyourleadsofficial@gmail.com" className="text-blue-600 font-semibold hover:underline">
                makeyourleadsofficial@gmail.com
              </a>.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
