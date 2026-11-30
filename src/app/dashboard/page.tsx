'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Download,
  Search,
  RefreshCw,
  LogOut,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Database,
  Star,
  CreditCard,
  Zap,
  CheckCircle2,
  X,
  Calculator,
  Calendar,
  Receipt,
  Puzzle,
} from 'lucide-react';
import { CREDIT_PLANS, CreditPlan } from '@/lib/creditPlans';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface Lead {
  id: string;
  source: 'GOOGLE_MAPS' | 'LINKEDIN';
  searchQuery: string;
  name: string;
  phoneNumber?: string;
  formattedPhone?: string;
  email?: string;
  address?: string;
  websiteUrl?: string;
  googleRating?: number;
  linkedinUrl?: string;
  createdAt: string;
}

export default function ClientDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; email: string; creditsBalance: number } | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'GOOGLE_MAPS' | 'LINKEDIN'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exportStartDate, setExportStartDate] = useState('');
  const [exportEndDate, setExportEndDate] = useState('');
  const [activeTab, setActiveTab] = useState<'LEADS' | 'PAYMENTS'>('LEADS');
  const [payments, setPayments] = useState<Array<{ id: string; amount: number; type: string; description: string; createdAt: string }>>([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalFilteredLeads, setTotalFilteredLeads] = useState(0);
  const [stats, setStats] = useState({ totalLeads: 0, mapsLeads: 0, linkedinLeads: 0, creditsBalance: 0 });

  // Top Up & Razorpay state
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<CreditPlan | null>(CREDIT_PLANS[0]);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customCredits, setCustomCredits] = useState('1000');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Modern Dialog Notification State
  const [feedbackModal, setFeedbackModal] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
  });

  const showFeedback = (title: string, message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setFeedbackModal({ isOpen: true, type, title, message });
  };

  // Column selection for export
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    'name',
    'formattedPhone',
    'email',
    'searchQuery',
    'source',
    'address',
    'websiteUrl',
    'linkedinUrl',
  ]);

  const availableColumns = [
    { key: 'name', label: 'Name / Business Name' },
    { key: 'formattedPhone', label: 'Phone / WhatsApp' },
    { key: 'email', label: 'Email Address' },
    { key: 'searchQuery', label: 'Target Search Query' },
    { key: 'source', label: 'Lead Source (Maps/LinkedIn)' },
    { key: 'address', label: 'Full Address' },
    { key: 'websiteUrl', label: 'Website URL' },
    { key: 'googleRating', label: 'Google Rating' },
    { key: 'linkedinUrl', label: 'LinkedIn Profile' },
    { key: 'createdAt', label: 'Scraped Date' },
  ];

  // Dynamically load Razorpay checkout script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.success && data.user) {
        setUser(data.user);
      } else {
        router.push('/login');
      }
    } catch {
      router.push('/login');
    }
  };

  const fetchLeads = async (
    targetPage = page,
    src = sourceFilter,
    query = searchQuery,
    sDate = startDate,
    eDate = endDate
  ) => {
    setLoading(true);
    try {
      let url = `/api/leads?page=${targetPage}&limit=50`;
      if (src !== 'ALL') url += `&source=${src}`;
      if (query) url += `&query=${encodeURIComponent(query)}`;
      if (sDate) url += `&startDate=${encodeURIComponent(sDate)}`;
      if (eDate) url += `&endDate=${encodeURIComponent(eDate)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads);
        setTotalPages(data.pagination.totalPages || 1);
        setTotalFilteredLeads(data.pagination.totalCount || 0);
        setStats(data.stats);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchPayments = async () => {
    setLoadingPayments(true);
    try {
      const res = await fetch('/api/payments/history');
      const data = await res.json();
      if (data.success) {
        setPayments(data.transactions || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingPayments(false);
    }
  };

  useEffect(() => {
    fetchSession();
    fetchLeads(1, 'ALL', '');
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const customCreditsNum = parseInt(customCredits, 10) || 0;
  const customPriceInr = Math.round(customCreditsNum * 1.5);

  const handleInitiatePayment = async () => {
    if (!window.Razorpay) {
      showFeedback('Gateway Loading', 'Razorpay payment gateway is loading. Please try again in a few seconds.', 'info');
      return;
    }

    if (isCustomMode && customCreditsNum < 100) {
      showFeedback('Minimum Required', 'Please enter at least 100 credits for custom top-up.', 'info');
      return;
    }

    setIsProcessingPayment(true);
    try {
      const payload = isCustomMode
        ? { planId: 'custom', customCredits: customCreditsNum }
        : { planId: selectedPlan?.id };

      const res = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!data.success) {
        showFeedback('Order Failed', data.error || 'Failed to create payment order', 'error');
        setIsProcessingPayment(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'MakeYourLeads',
        description: data.order.planName,
        image: '/iconlogo.png',
        order_id: data.order.id,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                planId: data.order.planId,
                credits: data.order.credits,
                customAmount: data.order.priceInr,
              }),
            });

            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              setStats((prev) => ({ ...prev, creditsBalance: verifyData.creditsBalance }));
              setIsTopUpOpen(false);
              fetchSession();
              if (activeTab === 'PAYMENTS') fetchPayments();
              showFeedback('Top-Up Successful! 🎉', verifyData.message, 'success');
            } else {
              showFeedback('Verification Notice', verifyData.error || 'Payment signature could not be verified.', 'error');
            }
          } catch (verErr: any) {
            showFeedback('Verification Error', verErr.message || 'Error communicating with verification service.', 'error');
          }
        },
        prefill: {
          name: data.user.name,
          email: data.user.email,
        },
        theme: {
          color: '#2563eb',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err: any) {
      showFeedback('Payment Error', err.message || 'An unexpected error occurred.', 'error');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Safe Excel CSV Exporter with Formula Escaping
  const exportFilteredLeads = async () => {
    try {
      let url = `/api/leads?all=true`;
      if (sourceFilter !== 'ALL') url += `&source=${sourceFilter}`;
      if (searchQuery) url += `&query=${encodeURIComponent(searchQuery)}`;
      if (exportStartDate) url += `&startDate=${encodeURIComponent(exportStartDate)}`;
      if (exportEndDate) url += `&endDate=${encodeURIComponent(exportEndDate)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (!data.success || !data.leads || data.leads.length === 0) {
        showFeedback('No Data to Export', 'No leads match your selected filters and date range.', 'info');
        return;
      }

      const allFetchedLeads: Lead[] = data.leads;

      const headers = selectedColumns.map((colKey) => {
        const found = availableColumns.find((c) => c.key === colKey);
        return `"${found ? found.label : colKey}"`;
      });

      const rows = allFetchedLeads.map((lead: any) => {
        return selectedColumns
          .map((colKey) => {
            let val = lead[colKey] ?? '';

            if (colKey === 'formattedPhone' || colKey === 'phoneNumber') {
              if (val) {
                return `="${String(val).replace(/"/g, '""')}"`;
              }
              return '""';
            }

            if (colKey === 'createdAt') {
              val = new Date(val).toLocaleDateString();
            }

            return `"${String(val).replace(/"/g, '""')}"`;
          })
          .join(',');
      });

      const csvContent = [headers.join(','), ...rows].join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const urlBlob = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = urlBlob;
      link.download = `makeyourleads_export_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(urlBlob);
      setIsExportModalOpen(false);
    } catch (err: any) {
      showFeedback('Export Failed', err.message || 'Could not export CSV.', 'error');
    }
  };

  const liveCredits = stats.creditsBalance ?? user?.creditsBalance ?? 0;

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0B132B] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center">
          <Link href="/dashboard">
            <Image
              src="/fulllogo.png"
              alt="MakeYourLeads"
              width={165}
              height={36}
              className="h-8 w-auto object-contain"
              priority
            />
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Workspace
          </div>
          <button
            onClick={() => setActiveTab('LEADS')}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition ${
              activeTab === 'LEADS'
                ? 'bg-[#0B132B] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B132B]'
            }`}
          >
            <Database className="h-4 w-4" />
            <span>Leads CRM</span>
            <span className={`ml-auto font-mono text-[11px] ${activeTab === 'LEADS' ? 'text-slate-300' : 'text-slate-400'}`}>
              {stats.totalLeads.toLocaleString()}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('PAYMENTS');
              fetchPayments();
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition ${
              activeTab === 'PAYMENTS'
                ? 'bg-[#0B132B] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B132B]'
            }`}
          >
            <Receipt className="h-4 w-4" />
            <span>Payments &amp; Top-Ups</span>
          </button>

          <div className="pt-4 px-3 pb-2 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Chrome Extension
          </div>
          <a
            href="/makeyourleads-extension.zip"
            download
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0B132B] transition"
          >
            <Puzzle className="h-4 w-4 text-emerald-600" />
            <span>Download Extension</span>
          </a>
        </nav>

        {/* Bottom Credit Wallet & Account */}
        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="p-3.5 rounded-lg bg-[#0B132B] text-white">
            <div className="flex items-center justify-between text-[11px] text-slate-300 mb-1">
              <span>Available Credits</span>
              <span className="font-mono text-emerald-400 font-semibold">ACTIVE</span>
            </div>
            <div className="font-mono text-2xl font-bold tracking-tight">
              {liveCredits.toLocaleString()}
            </div>
            <button
              onClick={() => setIsTopUpOpen(true)}
              className="mt-3 w-full py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition flex items-center justify-center gap-1.5"
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>Top Up Credits</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-[#0B132B] truncate">{user?.name || 'Account'}</div>
              <div className="text-[10px] font-mono text-slate-500 truncate" title={user?.email}>
                {user?.email}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-[#0B132B] transition"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
        <Link href="/dashboard">
          <Image src="/fulllogo.png" alt="MakeYourLeads" width={140} height={32} className="h-7 w-auto object-contain" priority />
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
            {liveCredits.toLocaleString()} cr
          </span>
          <button
            onClick={() => setIsTopUpOpen(true)}
            className="px-2.5 py-1 rounded bg-blue-600 text-white text-xs font-semibold"
          >
            Top Up
          </button>
          <button
            onClick={handleLogout}
            className="p-1.5 rounded border border-slate-200 text-slate-600"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#0B132B]">
                {activeTab === 'LEADS' ? 'Leads CRM' : 'Payments & Credit Top-Ups'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Sync Email: <span className="font-mono font-semibold text-blue-700">{user?.email}</span>
              </p>
            </div>

            {/* Mobile Tab Switcher + Desktop Quick Export */}
            <div className="flex items-center gap-2">
              <div className="flex lg:hidden rounded-md border border-slate-200 bg-white p-0.5">
                <button
                  onClick={() => setActiveTab('LEADS')}
                  className={`px-3 py-1.5 rounded text-xs font-semibold ${
                    activeTab === 'LEADS' ? 'bg-[#0B132B] text-white' : 'text-slate-600'
                  }`}
                >
                  Leads
                </button>
                <button
                  onClick={() => {
                    setActiveTab('PAYMENTS');
                    fetchPayments();
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-semibold ${
                    activeTab === 'PAYMENTS' ? 'bg-[#0B132B] text-white' : 'text-slate-600'
                  }`}
                >
                  Payments
                </button>
              </div>

              {activeTab === 'LEADS' && (
                <button
                  onClick={() => {
                    setExportStartDate(startDate);
                    setExportEndDate(endDate);
                    setIsExportModalOpen(true);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>
          </div>

          {/* Unified Architectural Metric Strip */}
          <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-4 sm:p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                Total Unique Leads
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#0B132B] mt-1">
                {stats.totalLeads.toLocaleString()}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                Google Maps Leads
              </div>
              <div className="font-mono text-2xl font-extrabold text-emerald-700 mt-1">
                {stats.mapsLeads.toLocaleString()}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                LinkedIn Decision Makers
              </div>
              <div className="font-mono text-2xl font-extrabold text-blue-700 mt-1">
                {stats.linkedinLeads.toLocaleString()}
              </div>
            </div>
          </div>

          {activeTab === 'LEADS' ? (
            <>
              {/* Crisp Toolbar */}
              <div className="bg-white border border-slate-200 rounded-lg p-3 flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 bg-[#FAFBFD] border border-slate-200 px-3 py-1.5 rounded-md text-xs">
                  <span className="text-slate-500 font-medium">Channel:</span>
                  <select
                    value={sourceFilter}
                    onChange={(e) => {
                      const s = e.target.value as any;
                      setSourceFilter(s);
                      setPage(1);
                      fetchLeads(1, s, searchQuery, startDate, endDate);
                    }}
                    className="bg-transparent text-[#0B132B] font-semibold focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All Sources</option>
                    <option value="GOOGLE_MAPS">Google Maps</option>
                    <option value="LINKEDIN">LinkedIn</option>
                  </select>
                </div>

                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search name, phone, email, or query..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                      fetchLeads(1, sourceFilter, e.target.value, startDate, endDate);
                    }}
                    className="w-full bg-[#FAFBFD] border border-slate-200 rounded-md pl-9 pr-3 py-1.5 text-xs text-[#0B132B] placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>

                <div className="flex items-center gap-1.5 bg-[#FAFBFD] border border-slate-200 px-2.5 py-1 rounded-md text-xs">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setPage(1);
                      fetchLeads(1, sourceFilter, searchQuery, e.target.value, endDate);
                    }}
                    className="bg-transparent text-[#0B132B] text-[11px] font-mono focus:outline-none [color-scheme:light]"
                    title="From Date"
                  />
                  <span className="text-slate-400">→</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setPage(1);
                      fetchLeads(1, sourceFilter, searchQuery, startDate, e.target.value);
                    }}
                    className="bg-transparent text-[#0B132B] text-[11px] font-mono focus:outline-none [color-scheme:light]"
                    title="To Date"
                  />
                  {(startDate || endDate) && (
                    <button
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setPage(1);
                        fetchLeads(1, sourceFilter, searchQuery, '', '');
                      }}
                      className="text-slate-400 hover:text-[#0B132B] ml-1"
                      title="Clear dates"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <button
                  onClick={() => fetchLeads(page, sourceFilter, searchQuery, startDate, endDate)}
                  className="p-2 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-500 hover:text-[#0B132B] transition"
                  title="Refresh leads"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
                </button>
              </div>

              {/* High-Density CRM Table */}
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFBFD] text-slate-500 font-mono text-[11px] uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Source</th>
                        <th className="py-3 px-4 font-semibold">Contact / Business</th>
                        <th className="py-3 px-4 font-semibold">Phone / WhatsApp</th>
                        <th className="py-3 px-4 font-semibold">Email</th>
                        <th className="py-3 px-4 font-semibold">Search Query</th>
                        <th className="py-3 px-4 font-semibold">Rating</th>
                        <th className="py-3 px-4 font-semibold text-right">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {loading ? (
                        <tr>
                          <td colSpan={7} className="text-center py-14 text-slate-500">
                            <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-blue-600" />
                            Loading verified leads...
                          </td>
                        </tr>
                      ) : leads.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center py-16 text-slate-500">
                            <Database className="h-7 w-7 mx-auto mb-2 text-slate-300" />
                            No leads match your current filters.
                          </td>
                        </tr>
                      ) : (
                        leads.map((lead) => (
                          <tr key={lead.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-3 px-4 whitespace-nowrap">
                              {lead.source === 'GOOGLE_MAPS' ? (
                                <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  MAPS
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                                  LINKEDIN
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-[#0B132B] max-w-[220px] truncate">{lead.name}</div>
                              {lead.address && (
                                <div className="text-[11px] text-slate-500 truncate max-w-[240px]">{lead.address}</div>
                              )}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {lead.formattedPhone || lead.phoneNumber ? (
                                <a
                                  href={`https://wa.me/${(lead.formattedPhone || lead.phoneNumber || '').replace(/[^\d]/g, '')}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="font-mono text-emerald-700 font-semibold hover:underline"
                                >
                                  {lead.formattedPhone || lead.phoneNumber}
                                </a>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {lead.email ? (
                                <a href={`mailto:${lead.email}`} className="text-blue-700 hover:underline font-medium">
                                  {lead.email}
                                </a>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <span className="text-slate-600 truncate block max-w-[160px]">{lead.searchQuery || '—'}</span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              {lead.googleRating ? (
                                <div className="inline-flex items-center gap-1 font-mono font-semibold text-amber-600">
                                  <Star className="h-3 w-3 fill-current" />
                                  <span>{lead.googleRating}</span>
                                </div>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {lead.websiteUrl ? (
                                <a
                                  href={lead.websiteUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-medium transition"
                                >
                                  <span>Site</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : lead.linkedinUrl ? (
                                <a
                                  href={lead.linkedinUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[11px] font-medium transition"
                                >
                                  <span>Profile</span>
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Bar */}
                <div className="px-4 py-3 bg-[#FAFBFD] border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
                  <span>
                    Showing <span className="font-mono font-bold text-[#0B132B]">{leads.length}</span> of{' '}
                    <span className="font-mono font-bold text-[#0B132B]">{totalFilteredLeads.toLocaleString()}</span> leads
                    (Page <span className="font-mono font-bold text-[#0B132B]">{page}</span> of{' '}
                    <span className="font-mono font-bold text-[#0B132B]">{totalPages}</span>)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      disabled={page <= 1}
                      onClick={() => {
                        const p = Math.max(1, page - 1);
                        setPage(p);
                        fetchLeads(p);
                      }}
                      className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-semibold flex items-center gap-1"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Prev</span>
                    </button>
                    <span className="px-3 py-1.5 bg-white rounded-md font-mono font-bold text-[#0B132B] border border-slate-200">
                      {page} / {totalPages}
                    </span>
                    <button
                      disabled={page >= totalPages}
                      onClick={() => {
                        const p = Math.min(totalPages, page + 1);
                        setPage(p);
                        fetchLeads(p);
                      }}
                      className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-semibold flex items-center gap-1"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Payments & Top-Ups History Tab */
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-[#0B132B]">Credit Purchases &amp; Grants</h2>
                  <p className="text-xs text-slate-500">Ledger of all Razorpay top-ups and account credit allocations</p>
                </div>
                <button
                  onClick={fetchPayments}
                  className="p-2 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-500 hover:text-[#0B132B] transition"
                  title="Refresh payments"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingPayments ? 'animate-spin text-blue-600' : ''}`} />
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFBFD] text-slate-500 font-mono text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Date &amp; Time</th>
                      <th className="py-3 px-4 font-semibold">Type</th>
                      <th className="py-3 px-4 font-semibold">Description</th>
                      <th className="py-3 px-4 font-semibold text-right">Credits Added</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loadingPayments ? (
                      <tr>
                        <td colSpan={4} className="py-14 text-center text-slate-500">
                          Loading payment history...
                        </td>
                      </tr>
                    ) : payments.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-14 text-center text-slate-500">
                          No payments recorded yet. Click <strong>Top Up Credits</strong> to add credits.
                        </td>
                      </tr>
                    ) : (
                      payments.map((tx) => (
                        <tr key={tx.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4 text-slate-600 font-mono whitespace-nowrap">
                            {new Date(tx.createdAt).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                                tx.type === 'CREDIT_PURCHASE'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-blue-50 text-blue-700 border border-blue-200'
                              }`}
                            >
                              {tx.type === 'CREDIT_PURCHASE' ? 'RAZORPAY' : 'ADMIN GRANT'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-700">{tx.description}</td>
                          <td className="py-3 px-4 text-right font-mono font-bold text-emerald-700 whitespace-nowrap">
                            +{tx.amount.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Razorpay Top-Up Modal */}
      {isTopUpOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B132B]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full p-6 shadow-xl relative">
            <button
              onClick={() => setIsTopUpOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-md hover:bg-slate-100 text-slate-500"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600 mb-1">
                Instant Credit Top-Up
              </div>
              <h2 className="font-display text-xl font-extrabold text-[#0B132B]">
                Add Verified Lead Credits
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                1 Credit = 1 Verified Contact with Phone or Email. Credits never expire.
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="flex rounded-md bg-slate-100 p-1 border border-slate-200 mb-5">
              <button
                type="button"
                onClick={() => setIsCustomMode(false)}
                className={`flex-1 py-2 text-xs font-semibold rounded transition ${
                  !isCustomMode ? 'bg-white text-[#0B132B] shadow-sm' : 'text-slate-600 hover:text-[#0B132B]'
                }`}
              >
                Standard Packs
              </button>
              <button
                type="button"
                onClick={() => setIsCustomMode(true)}
                className={`flex-1 py-2 text-xs font-semibold rounded transition flex items-center justify-center gap-1.5 ${
                  isCustomMode ? 'bg-white text-[#0B132B] shadow-sm' : 'text-slate-600 hover:text-[#0B132B]'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Custom Amount (₹1.50 / Lead)</span>
              </button>
            </div>

            {!isCustomMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                {CREDIT_PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan)}
                    className={`cursor-pointer rounded-lg p-4 border transition relative ${
                      selectedPlan?.id === plan.id
                        ? 'bg-blue-50/70 border-blue-600 ring-1 ring-blue-600'
                        : 'bg-[#FAFBFD] border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute -top-2.5 right-3 bg-blue-600 text-white font-mono text-[9px] font-bold uppercase px-2 py-0.5 rounded">
                        Popular
                      </span>
                    )}
                    <div className="text-xs font-bold text-[#0B132B]">{plan.name}</div>
                    <div className="font-mono text-xl font-extrabold text-[#0B132B] mt-2">
                      {plan.credits.toLocaleString()}{' '}
                      <span className="text-[11px] font-sans font-normal text-slate-500">Leads</span>
                    </div>
                    <div className="font-mono text-base font-bold text-emerald-700 mt-1">
                      ₹{plan.priceInr.toLocaleString()}
                    </div>
                    <div className="font-mono text-[10px] text-slate-500 mt-2 bg-white border border-slate-200 rounded px-2 py-0.5 inline-block">
                      {plan.badge}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#FAFBFD] p-5 rounded-lg border border-slate-200 mb-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#0B132B] mb-0.5">
                      Number of Leads / Credits
                    </label>
                    <span className="text-[11px] text-slate-500">Custom rate: ₹1.50 per lead (Min 100)</span>
                  </div>
                  <div className="w-full sm:w-44">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customCredits}
                      onChange={(e) => setCustomCredits(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 1000"
                      className="w-full bg-white border border-slate-300 rounded-md px-3 py-2 text-base font-mono font-bold text-[#0B132B] focus:outline-none focus:border-blue-600 text-right"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {['200', '500', '1500', '3000', '5000'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomCredits(preset)}
                      className="flex-1 py-1.5 rounded border border-slate-200 bg-white hover:bg-slate-100 font-mono text-[11px] font-semibold text-slate-700 transition"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-600 font-semibold block">Total Payable</span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {customCreditsNum.toLocaleString()} leads × ₹1.50
                    </span>
                  </div>
                  <div className="font-mono text-2xl font-extrabold text-emerald-700">
                    ₹{customPriceInr.toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2 bg-[#FAFBFD] p-3.5 rounded-lg border border-slate-200 text-xs mb-5 text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                <span>Zero duplicate charges: already-saved leads are bypassed free</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                <span>Supports UPI, GooglePay, PhonePe, Cards &amp; NetBanking</span>
              </div>
            </div>

            <button
              disabled={isProcessingPayment}
              onClick={handleInitiatePayment}
              className="w-full py-3 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <CreditCard className="h-4 w-4" />
              <span>
                {isProcessingPayment
                  ? 'Initiating Gateway...'
                  : isCustomMode
                  ? `Pay ₹${customPriceInr.toLocaleString()} & Get ${customCreditsNum.toLocaleString()} Credits`
                  : `Pay ₹${selectedPlan?.priceInr.toLocaleString()} & Get ${selectedPlan?.credits.toLocaleString()} Credits`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Export Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#0B132B]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 shadow-xl">
            <h2 className="font-display text-lg font-extrabold text-[#0B132B] mb-1">Export Leads to CSV / Excel</h2>
            <p className="text-xs text-slate-500 mb-4">
              Exports currently filtered leads ({sourceFilter === 'ALL' ? 'All Sources' : sourceFilter}
              {searchQuery ? `, matching "${searchQuery}"` : ''}). Phone numbers are formula-escaped automatically.
            </p>

            {/* Export Date Range */}
            <div className="bg-[#FAFBFD] border border-slate-200 rounded-md p-3 mb-4">
              <div className="text-[11px] font-bold text-[#0B132B] mb-2 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                <span>Date Range (Optional)</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">From Date</label>
                  <input
                    type="date"
                    value={exportStartDate}
                    onChange={(e) => setExportStartDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-mono text-[#0B132B] focus:outline-none focus:border-blue-600 [color-scheme:light]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1">To Date</label>
                  <input
                    type="date"
                    value={exportEndDate}
                    onChange={(e) => setExportEndDate(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-md px-2.5 py-1.5 text-xs font-mono text-[#0B132B] focus:outline-none focus:border-blue-600 [color-scheme:light]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto mb-6 pr-1">
              {availableColumns.map((col) => {
                const checked = selectedColumns.includes(col.key);
                return (
                  <label
                    key={col.key}
                    className={`flex items-center gap-2 p-2.5 rounded-md border text-xs cursor-pointer transition ${
                      checked
                        ? 'bg-blue-50 border-blue-600 text-[#0B132B] font-semibold'
                        : 'bg-[#FAFBFD] border-slate-200 text-slate-600'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => {
                        if (checked) {
                          setSelectedColumns(selectedColumns.filter((c) => c !== col.key));
                        } else {
                          setSelectedColumns([...selectedColumns, col.key]);
                        }
                      }}
                      className="rounded border-slate-300 text-blue-600 focus:ring-0"
                    />
                    <span className="truncate">{col.label}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                onClick={exportFilteredLeads}
                className="px-5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition flex items-center gap-1.5"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Spreadsheet</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-App Notification Modal */}
      {feedbackModal.isOpen && (
        <div className="fixed inset-0 z-[60] bg-[#0B132B]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-sm w-full p-6 shadow-xl text-center relative overflow-hidden">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-lg mb-4 bg-slate-100 border border-slate-200 text-xl">
              {feedbackModal.type === 'success' ? '🎉' : feedbackModal.type === 'error' ? '⚠️' : 'ℹ️'}
            </div>

            <h3 className="font-display text-lg font-extrabold text-[#0B132B] mb-1.5">
              {feedbackModal.title}
            </h3>

            <p className="text-xs text-slate-600 mb-5 leading-relaxed">
              {feedbackModal.message}
            </p>

            <button
              onClick={() => setFeedbackModal((prev) => ({ ...prev, isOpen: false }))}
              className="w-full py-2.5 rounded-md bg-[#0B132B] hover:bg-slate-800 text-white font-semibold text-xs transition"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
