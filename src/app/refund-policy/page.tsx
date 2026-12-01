import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function RefundPolicyPage() {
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
            <h1 className="font-display text-3xl font-extrabold text-[#0B132B]">Refund &amp; Cancellation Policy</h1>
            <p className="text-xs font-mono text-slate-400 mt-1">Last updated: December 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">1. Free Trial</h2>
            <p>
              Every new MakeYourLeads account receives 50 free trial credits upon email verification so you can fully test the Chrome extension and CRM export before purchasing any paid credits.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">2. Digital Credits &amp; Refunds</h2>
            <p>
              Because MakeYourLeads provides instant digital lead credits that never expire, consumed credits are non-refundable. However, if you experience a duplicate payment, failed credit allocation after payment, or a verified technical issue where credits were not delivered, we will issue a full refund or credit adjustment within 5–7 business days.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">3. Cancellations</h2>
            <p>
              MakeYourLeads has no recurring monthly subscriptions—all purchases are one-time top-ups, so there is no subscription to cancel.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">4. Request a Refund</h2>
            <p>
              To report a billing issue, email{' '}
              <a href="mailto:makeyourleadsofficial@gmail.com" className="text-blue-600 font-semibold hover:underline">
                makeyourleadsofficial@gmail.com
              </a>{' '}
              with your registered email and Razorpay payment ID.
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
