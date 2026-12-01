import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Clock, MessageSquare } from 'lucide-react';

export default function ContactPage() {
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

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex-1 w-full">
        <div className="bg-white border border-slate-200 rounded-lg p-8 space-y-6">
          <div>
            <h1 className="font-display text-3xl font-extrabold text-[#0B132B]">Contact &amp; Support</h1>
            <p className="text-sm text-slate-600 mt-1">
              Need help with your account, Chrome extension, or bulk credit top-ups? Reach out directly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <div className="p-5 rounded-lg border border-slate-200 bg-[#FAFBFD]">
              <Mail className="h-5 w-5 text-blue-600 mb-3" />
              <div className="text-xs font-bold text-[#0B132B] mb-1">Email Support</div>
              <a
                href="mailto:makeyourleadsofficial@gmail.com"
                className="text-xs font-mono text-blue-600 hover:underline break-all"
              >
                makeyourleadsofficial@gmail.com
              </a>
            </div>

            <div className="p-5 rounded-lg border border-slate-200 bg-[#FAFBFD]">
              <Clock className="h-5 w-5 text-emerald-600 mb-3" />
              <div className="text-xs font-bold text-[#0B132B] mb-1">Response Time</div>
              <p className="text-xs text-slate-600">Within 24 hours (Mon – Sat, 10 AM – 7 PM IST)</p>
            </div>

            <div className="p-5 rounded-lg border border-slate-200 bg-[#FAFBFD]">
              <MessageSquare className="h-5 w-5 text-[#0B132B] mb-3" />
              <div className="text-xs font-bold text-[#0B132B] mb-1">Billing &amp; Enterprise</div>
              <p className="text-xs text-slate-600">Contact us for agency volume packs or Razorpay billing queries.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
