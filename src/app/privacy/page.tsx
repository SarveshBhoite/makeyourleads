import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function PrivacyPolicyPage() {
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
            <h1 className="font-display text-3xl font-extrabold text-[#0B132B]">Privacy Policy</h1>
            <p className="text-xs font-mono text-slate-400 mt-1">Last updated: December 2026</p>
          </div>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">1. Information We Collect</h2>
            <p>
              When you register for MakeYourLeads, we collect your name, email address, and encrypted authentication credentials. When you purchase credits, payments are processed securely by Razorpay; we do not store your credit card, UPI, or banking details on our servers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">2. Chrome Extension Data &amp; Permissions</h2>
            <p>
              The MakeYourLeads Chrome Extension only activates when you explicitly click &quot;Scrape&quot; on a supported Google Maps or LinkedIn search page.
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>activeTab &amp; scripting:</strong> Used strictly to read publicly visible business listings or profile contact cards on the active tab when you initiate extraction.</li>
              <li><strong>storage:</strong> Used to store your linked MakeYourLeads email and temporarily hold extracted leads before syncing to your dashboard.</li>
              <li>We do not track your browsing history, sell your data, or access unrelated tabs.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">3. Data Storage &amp; Security</h2>
            <p>
              Leads synced to your MakeYourLeads CRM are isolated to your account and are never shared with or sold to other users. You may export or request deletion of your account data at any time.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-display text-lg font-bold text-[#0B132B]">4. Contact Us</h2>
            <p>
              For privacy inquiries or data deletion requests, contact us at{' '}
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
