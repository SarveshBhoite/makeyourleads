'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Download,
  Filter,
  Search,
  RefreshCw,
  LogOut,
  Sparkles,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Database,
  Star,
  Check,
  ShieldCheck,
  CreditCard,
  Zap,
  CheckCircle2,
  X,
  Calculator,
  Calendar,
  Receipt,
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
  const [selectedPlan, setSelectedPlan] = useState<CreditPlan | null>(CREDIT_PLANS[0]); // Default 700 pack
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customCredits, setCustomCredits] = useState('1000');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Modern Dialog Notification State (Replaces ugly browser alert)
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
    setFeedbackModal({
      isOpen: true,
      type,
      title,
      message,
    });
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

  // 50 Leads per page with server-side search & date-range pagination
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

  // Calculate Custom Price @ ₹1.5 per lead
  const customCreditsNum = parseInt(customCredits, 10) || 0;
  const customPriceInr = Math.round(customCreditsNum * 1.5);

  // Razorpay Checkout Handler (Supports both pre-built packs and custom credit top-up)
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
        alert('No leads available to export with current filters.');
        return;
      }

      const allFetchedLeads: Lead[] = data.leads;

      // Header row
      const headers = selectedColumns.map((colKey) => {
        const found = availableColumns.find((c) => c.key === colKey);
        return `"${found ? found.label : colKey}"`;
      });

      // Data rows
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
      alert(`Export error: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0f141f]/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Image
                src="/fulllogo.png"
                alt="MakeYourLeads"
                width={180}
                height={40}
                className="h-8 w-auto object-contain"
                priority
              />
            </Link>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold">
              <span className="text-slate-400">Sync Email:</span>
              <span className="text-blue-400 font-mono">{user?.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Credit Balance Badge with Top Up Button */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-bold">
              <Sparkles className="h-4 w-4" />
              <span>{(stats.creditsBalance ?? user?.creditsBalance ?? 0).toLocaleString()} Credits</span>
            </div>

            <button
              onClick={() => setIsTopUpOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/25 transition"
            >
              <Zap className="h-3.5 w-3.5 fill-current" />
              <span>Top Up</span>
            </button>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1 space-y-6">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-slate-800/80">
            <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">Total Unique Leads</span>
            <div className="text-3xl font-extrabold text-white mt-1">{stats.totalLeads.toLocaleString()}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-slate-800/80">
            <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">📍 Google Maps Leads</span>
            <div className="text-3xl font-extrabold text-emerald-400 mt-1">{stats.mapsLeads.toLocaleString()}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-slate-800/80">
            <span className="text-xs text-slate-400 font-semibold block uppercase tracking-wider">💼 LinkedIn Decision Makers</span>
            <div className="text-3xl font-extrabold text-blue-400 mt-1">{stats.linkedinLeads.toLocaleString()}</div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-800/80 pb-3">
          <button
            onClick={() => setActiveTab('LEADS')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'LEADS'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'bg-[#0f141f] text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Leads CRM</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('PAYMENTS');
              fetchPayments();
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'PAYMENTS'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                : 'bg-[#0f141f] text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Receipt className="h-3.5 w-3.5" />
            <span>Payments &amp; Top-Ups</span>
          </button>
        </div>

        {activeTab === 'LEADS' ? (
          <>
            {/* Filter & Actions Bar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-[#0f141f] p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Channel Filter */}
                <div className="flex items-center gap-1.5 bg-[#151c2c] border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
                  <span className="text-slate-400 font-semibold">Source:</span>
                  <select
                    value={sourceFilter}
                    onChange={(e) => {
                      const s = e.target.value as any;
                      setSourceFilter(s);
                      setPage(1);
                      fetchLeads(1, s, searchQuery, startDate, endDate);
                    }}
                    className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">🌐 All Channels</option>
                    <option value="GOOGLE_MAPS">📍 Google Maps</option>
                    <option value="LINKEDIN">💼 LinkedIn</option>
                  </select>
                </div>

                {/* Live Global Search with Instant Pagination Sync */}
                <div className="relative flex-1 sm:w-56">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search across all leads..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setPage(1);
                      fetchLeads(1, sourceFilter, e.target.value, startDate, endDate);
                    }}
                    className="w-full bg-[#151c2c] border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Date Range Filter */}
                <div className="flex items-center gap-1.5 bg-[#151c2c] border border-slate-800 px-2.5 py-1 rounded-xl text-xs">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      setPage(1);
                      fetchLeads(1, sourceFilter, searchQuery, e.target.value, endDate);
                    }}
                    className="bg-transparent text-white text-[11px] focus:outline-none [color-scheme:dark]"
                    title="From Date"
                  />
                  <span className="text-slate-500">to</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      setPage(1);
                      fetchLeads(1, sourceFilter, searchQuery, startDate, e.target.value);
                    }}
                    className="bg-transparent text-white text-[11px] focus:outline-none [color-scheme:dark]"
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
                      className="text-slate-400 hover:text-white ml-1"
                      title="Clear dates"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                <button
                  onClick={() => fetchLeads(page, sourceFilter, searchQuery, startDate, endDate)}
                  className="p-2 rounded-xl bg-[#151c2c] border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition"
                  title="Refresh leads"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-400' : ''}`} />
                </button>
              </div>

              {/* Export Action */}
              <button
                onClick={() => {
                  setExportStartDate(startDate);
                  setExportEndDate(endDate);
                  setIsExportModalOpen(true);
                }}
                className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export to CSV / Excel</span>
              </button>
            </div>

        {/* Leads Table */}
        <div className="bg-[#0f141f] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#151c2c] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-4">Channel</th>
                  <th className="py-3.5 px-4">Contact / Name</th>
                  <th className="py-3.5 px-4">Phone / WhatsApp</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Target Query</th>
                  <th className="py-3.5 px-4">Rating / Reviews</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-500">
                      <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-500" />
                      Loading verified leads...
                    </td>
                  </tr>
                ) : leads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-slate-500">
                      <Database className="h-8 w-8 mx-auto mb-2 text-slate-600" />
                      No leads found matching your search. Start extracting with the MakeYourLeads extension!
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {lead.source === 'GOOGLE_MAPS' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            📍 Maps
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                            💼 LinkedIn
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-100 max-w-[200px] truncate">{lead.name}</div>
                        {lead.address && (
                          <div className="text-[11px] text-slate-500 truncate max-w-[220px]">{lead.address}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {lead.formattedPhone || lead.phoneNumber ? (
                          <a
                            href={`https://wa.me/${(lead.formattedPhone || lead.phoneNumber || '').replace(/[^\d]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-mono text-emerald-400 hover:text-emerald-300 font-bold hover:underline"
                          >
                            {lead.formattedPhone || lead.phoneNumber}
                          </a>
                        ) : (
                          <span className="text-slate-600 italic">No phone</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {lead.email ? (
                          <a href={`mailto:${lead.email}`} className="text-blue-400 hover:underline">
                            {lead.email}
                          </a>
                        ) : (
                          <span className="text-slate-600 italic">No email</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-slate-400 truncate block max-w-[150px]">{lead.searchQuery || '—'}</span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {lead.googleRating ? (
                          <div className="flex items-center gap-1 font-bold text-amber-400">
                            <Star className="h-3.5 w-3.5 fill-current" />
                            <span>{lead.googleRating}</span>
                          </div>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {lead.websiteUrl ? (
                          <a
                            href={lead.websiteUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                          >
                            <span>Site</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : lead.linkedinUrl ? (
                          <a
                            href={lead.linkedinUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 transition"
                          >
                            <span>Profile</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls - 50 items per page */}
          <div className="p-4 bg-[#151c2c] border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-xs text-slate-400">
              Showing <span className="font-bold text-white">{leads.length}</span> of{' '}
              <span className="font-bold text-white">{totalFilteredLeads.toLocaleString()}</span> leads (Page{' '}
              <span className="font-bold text-white">{page}</span> of{' '}
              <span className="font-bold text-white">{totalPages}</span>)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => {
                  const p = Math.max(1, page - 1);
                  setPage(p);
                  fetchLeads(p);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 text-xs font-semibold flex items-center gap-1"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>

              <span className="px-3 py-1 bg-slate-900 rounded-lg text-xs font-mono font-bold text-blue-400 border border-slate-800">
                {page} / {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => {
                  const p = Math.min(totalPages, page + 1);
                  setPage(p);
                  fetchLeads(p);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 text-xs font-semibold flex items-center gap-1"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
          </>
        ) : (
          /* Payments & Top-Ups History Tab */
          <div className="bg-[#0f141f] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">Payment &amp; Credit Top-Up History</h2>
                <p className="text-xs text-slate-400">All Razorpay purchases and admin credit grants for your account</p>
              </div>
              <button
                onClick={fetchPayments}
                className="p-2 rounded-xl bg-[#151c2c] border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition"
                title="Refresh payments"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingPayments ? 'animate-spin text-blue-400' : ''}`} />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#151c2c] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Date &amp; Time</th>
                    <th className="py-3.5 px-4">Type</th>
                    <th className="py-3.5 px-4">Description</th>
                    <th className="py-3.5 px-4 text-right">Credits Added</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {loadingPayments ? (
                    <tr>
                      <td colSpan={4} className="py-16 text-center text-slate-500">
                        Loading payment history...
                      </td>
                    </tr>
                  ) : payments.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-16 text-center text-slate-500">
                        No payments or credit top-ups found yet. Click <strong>Top Up</strong> to purchase credits.
                      </td>
                    </tr>
                  ) : (
                    payments.map((tx) => (
                      <tr key={tx.id} className="hover:bg-[#151c2c]/60 transition">
                        <td className="py-3.5 px-4 text-slate-300 font-mono">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              tx.type === 'CREDIT_PURCHASE'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                            }`}
                          >
                            {tx.type === 'CREDIT_PURCHASE' ? '💳 Razorpay Purchase' : '🎁 Admin Grant'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">{tx.description}</td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-400">
                          +{tx.amount.toLocaleString()} Credits
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Razorpay Credit Top Up Modal (With Pre-built Packs + Custom Lead Calculator) */}
      {isTopUpOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f141f] border border-slate-800 rounded-3xl max-w-xl w-full p-6 shadow-2xl relative max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setIsTopUpOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center mb-6">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 inline-block mb-2">
                Instant Credit Top-Up
              </span>
              <h2 className="text-xl font-extrabold text-white">Power Your Pipeline with Verified Leads</h2>
              <p className="text-xs text-slate-400 mt-1">
                1 Credit = 1 Full Verified Contact with Phone or Email. Credits never expire.
              </p>
            </div>

            {/* Mode Switcher: Prebuilt Packs vs Custom Calculator */}
            <div className="flex rounded-xl bg-[#151c2c] p-1 border border-slate-800 mb-5">
              <button
                type="button"
                onClick={() => setIsCustomMode(false)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                  !isCustomMode
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Standard Packs
              </button>
              <button
                type="button"
                onClick={() => setIsCustomMode(true)}
                className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                  isCustomMode
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Calculator className="h-3.5 w-3.5" />
                <span>Custom Amount (₹1.5 / Lead)</span>
              </button>
            </div>

            {!isCustomMode ? (
              /* Pre-built Packs */
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {CREDIT_PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan)}
                    className={`cursor-pointer rounded-2xl p-4 border transition relative ${
                      selectedPlan?.id === plan.id
                        ? 'bg-blue-600/10 border-blue-500 shadow-lg shadow-blue-500/10'
                        : 'bg-[#151c2c] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute -top-2.5 right-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow">
                        Most Popular
                      </span>
                    )}
                    <div className="text-xs font-bold text-slate-300">{plan.name}</div>
                    <div className="text-xl font-extrabold text-white mt-2">
                      {plan.credits.toLocaleString()}{' '}
                      <span className="text-[11px] font-normal text-slate-400">Leads</span>
                    </div>
                    <div className="text-base font-extrabold text-emerald-400 mt-1">₹{plan.priceInr.toLocaleString()}</div>
                    <div className="text-[10px] text-slate-400 mt-2 bg-slate-900/60 rounded px-2 py-0.5 inline-block">
                      {plan.badge}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Custom Lead Calculator (@ ₹1.5 per lead) */
              <div className="bg-[#151c2c] p-5 rounded-2xl border border-slate-800 mb-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <label className="block text-xs font-bold text-white mb-1">
                      Enter How Many Leads / Credits You Want:
                    </label>
                    <span className="text-[11px] text-slate-400">Custom rate: ₹1.50 per lead</span>
                  </div>
                  <div className="w-full sm:w-44">
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customCredits}
                      onChange={(e) => setCustomCredits(e.target.value.replace(/\D/g, ''))}
                      placeholder="e.g. 1000"
                      className="w-full bg-[#0f141f] border border-blue-500/40 rounded-xl px-3 py-2 text-base font-mono font-bold text-white focus:outline-none focus:border-blue-500 text-right"
                    />
                  </div>
                </div>

                {/* Quick presets */}
                <div className="flex items-center gap-2 pt-1">
                  {['200', '500', '1500', '3000', '5000'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomCredits(preset)}
                      className="flex-1 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 transition"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {/* Live Calculated Price Breakdown */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-semibold block">Total Payable Amount</span>
                    <span className="text-[10px] text-slate-500">
                      {customCreditsNum.toLocaleString()} leads × ₹1.50
                    </span>
                  </div>
                  <div className="text-2xl font-extrabold text-emerald-400">
                    ₹{customPriceInr.toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2.5 bg-[#151c2c] p-4 rounded-2xl border border-slate-800 text-xs mb-6">
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>Zero duplicate charges: leads already in your account are skipped free</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>Supports UPI, GooglePay, PhonePe, Cards, NetBanking</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                <span>Instant balance sync to your MakeYourLeads Chrome Extension</span>
              </div>
            </div>

            <button
              disabled={isProcessingPayment}
              onClick={handleInitiatePayment}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm shadow-xl shadow-blue-600/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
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

      {/* Safe Excel Column Selection Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f141f] border border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-1">Export Leads to CSV / Excel</h2>
            <p className="text-xs text-slate-400 mb-4">
              Exports currently filtered leads ({sourceFilter === 'ALL' ? 'All Channels' : sourceFilter}
              {searchQuery ? `, matching "${searchQuery}"` : ''}). Phone numbers are automatically formula-escaped.
            </p>

            {/* Export Date Range */}
            <div className="bg-[#151c2c] border border-slate-800 rounded-2xl p-3 mb-4">
              <div className="text-[11px] font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-blue-400" />
                <span>Date Range (Optional)</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">From Date</label>
                  <input
                    type="date"
                    value={exportStartDate}
                    onChange={(e) => setExportStartDate(e.target.value)}
                    className="w-full bg-[#0f141f] border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 mb-1">To Date</label>
                  <input
                    type="date"
                    value={exportEndDate}
                    onChange={(e) => setExportEndDate(e.target.value)}
                    className="w-full bg-[#0f141f] border border-slate-700 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 max-h-60 overflow-y-auto mb-6 pr-1">
              {availableColumns.map((col) => {
                const checked = selectedColumns.includes(col.key);
                return (
                  <label
                    key={col.key}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs cursor-pointer transition ${
                      checked
                        ? 'bg-blue-600/10 border-blue-500 text-white'
                        : 'bg-[#151c2c] border-slate-800 text-slate-400'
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
                      className="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-0"
                    />
                    <span className="truncate">{col.label}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
              >
                Cancel
              </button>
              <button
                onClick={exportFilteredLeads}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-emerald-600/20"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download Spreadsheet</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modern In-App Notification Modal (Replaces ugly browser alert) */}
      {feedbackModal.isOpen && (
        <div className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0f141f] border border-slate-800/90 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500" />
            
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 bg-slate-800/80 border border-slate-700/50 text-2xl shadow-inner">
              {feedbackModal.type === 'success' ? '🎉' : feedbackModal.type === 'error' ? '⚠️' : 'ℹ️'}
            </div>

            <h3 className="text-lg font-extrabold text-white mb-2 tracking-tight">
              {feedbackModal.title}
            </h3>

            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              {feedbackModal.message}
            </p>

            <button
              onClick={() => setFeedbackModal((prev) => ({ ...prev, isOpen: false }))}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/30 transition active:scale-[0.98]"
            >
              Great, Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
