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
} from 'lucide-react';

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
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ totalLeads: 0, mapsLeads: 0, linkedinLeads: 0, creditsBalance: 0 });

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

  const fetchLeads = async (targetPage = page, src = sourceFilter, query = searchQuery) => {
    setLoading(true);
    try {
      let url = `/api/leads?page=${targetPage}&limit=30`;
      if (src !== 'ALL') url += `&source=${src}`;
      if (query) url += `&query=${encodeURIComponent(query)}`;

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setLeads(data.leads);
        setTotalPages(data.pagination.totalPages);
        setPage(data.pagination.page);
        setStats(data.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
    fetchLeads(1);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const handleExportCSV = async () => {
    if (selectedColumns.length === 0) {
      alert('Please select at least one column to export.');
      return;
    }

    try {
      // Fetch all leads without pagination for complete export
      let url = `/api/leads?all=true`;
      if (sourceFilter !== 'ALL') url += `&source=${sourceFilter}`;
      if (searchQuery) url += `&query=${encodeURIComponent(searchQuery)}`;

      const res = await fetch(url);
      const data = await res.json();
      const exportList: Lead[] = data.leads || leads;

      if (exportList.length === 0) {
        alert('No leads available to export.');
        return;
      }

      const headers = selectedColumns.map((colKey) => {
        const meta = availableColumns.find((c) => c.key === colKey);
        return `"${meta?.label || colKey}"`;
      });

      const rows = exportList.map((lead) => {
        return selectedColumns
          .map((colKey) => {
            let val = (lead as any)[colKey] ?? '';

            // CRITICAL: Protect phone numbers with spreadsheet formula escape ="919876543210"
            // so Excel never converts 12-digit Indian numbers into scientific notation (9.177E+11)
            if (colKey === 'formattedPhone' || colKey === 'phoneNumber') {
              const strVal = String(val).trim();
              if (strVal) return `="${strVal.replace(/"/g, '""')}"`;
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
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0f172a]/90 backdrop-blur-md border-b border-slate-800">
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
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-xs font-semibold">
              <span className="text-slate-400">Sync Email:</span>
              <span className="text-sky-400 font-mono">{user?.email}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Credit Balance Badge */}
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <Sparkles className="h-4 w-4" />
              <span>{stats.creditsBalance ?? user?.creditsBalance ?? 0} Credits</span>
            </div>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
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
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold block">Total Leads Collected</span>
            <div className="text-2xl font-extrabold text-white mt-1">{stats.totalLeads}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold block">📍 Google Maps Leads</span>
            <div className="text-2xl font-extrabold text-emerald-400 mt-1">{stats.mapsLeads}</div>
          </div>
          <div className="p-5 rounded-2xl bg-[#0f172a] border border-slate-800">
            <span className="text-xs text-slate-400 font-semibold block">💼 LinkedIn Decision Makers</span>
            <div className="text-2xl font-extrabold text-sky-400 mt-1">{stats.linkedinLeads}</div>
          </div>
        </div>

        {/* Filter & Actions Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#0f172a] p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Channel Filter */}
            <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-xl text-xs">
              <span className="text-slate-400 font-semibold">Source:</span>
              <select
                value={sourceFilter}
                onChange={(e) => {
                  const s = e.target.value as any;
                  setSourceFilter(s);
                  fetchLeads(1, s, searchQuery);
                }}
                className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
              >
                <option value="ALL">🌐 All Channels</option>
                <option value="GOOGLE_MAPS">📍 Google Maps</option>
                <option value="LINKEDIN">💼 LinkedIn</option>
              </select>
            </div>

            {/* Keyword Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') fetchLeads(1, sourceFilter, searchQuery);
                }}
                placeholder="Search leads..."
                className="bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchLeads(page)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
              title="Refresh leads"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            <button
              onClick={() => setIsExportModalOpen(true)}
              disabled={leads.length === 0}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs shadow-md shadow-sky-500/20 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="h-4 w-4" /> Export CSV / Excel
            </button>
          </div>
        </div>

        {/* Leads Table */}
        <div className="bg-[#0f172a] rounded-3xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="text-[11px] uppercase tracking-wider text-slate-500 bg-slate-900/80 border-b border-slate-800 font-bold">
                <tr>
                  <th className="py-3.5 px-4">Channel / Query</th>
                  <th className="py-3.5 px-4">Name / Business</th>
                  <th className="py-3.5 px-4">Phone / WhatsApp</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Address / Website</th>
                  <th className="py-3.5 px-4">Date Added</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-slate-500">
                      No leads found. Open Google Maps or LinkedIn with the MakeYourLeads extension to start scraping!
                    </td>
                  </tr>
                ) : (
                  leads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-slate-800/40 transition">
                      {/* Source & Query */}
                      <td className="py-3.5 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              lead.source === 'LINKEDIN'
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            }`}
                          >
                            {lead.source === 'LINKEDIN' ? '💼 LinkedIn' : '📍 Maps'}
                          </span>
                          {lead.searchQuery && (
                            <span className="text-[10px] font-mono text-slate-500 max-w-[140px] truncate" title={lead.searchQuery}>
                              "{lead.searchQuery}"
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-4 font-bold text-white">
                        <div className="flex items-center gap-1.5">
                          <span>{lead.name}</span>
                          {lead.googleRating && (
                            <span className="flex items-center text-[10px] text-amber-400 font-bold">
                              <Star className="h-3 w-3 fill-amber-400 text-amber-400 mr-0.5 inline" />
                              {lead.googleRating}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 font-mono text-sky-400 font-semibold">
                        {lead.formattedPhone || lead.phoneNumber || 'N/A'}
                      </td>

                      {/* Email */}
                      <td className="py-3.5 px-4 font-mono text-slate-400 truncate max-w-[180px]">
                        {lead.email || '—'}
                      </td>

                      {/* Address / Links */}
                      <td className="py-3.5 px-4 text-slate-400 max-w-[200px] truncate">
                        {lead.websiteUrl ? (
                          <a
                            href={lead.websiteUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sky-400 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span className="truncate">{lead.websiteUrl.replace(/^https?:\/\//, '')}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : lead.linkedinUrl ? (
                          <a
                            href={lead.linkedinUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-blue-400 hover:underline flex items-center gap-1 font-semibold"
                          >
                            <span>View Profile</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        ) : (
                          lead.address || '—'
                        )}
                      </td>

                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 bg-slate-900/60 border-t border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => fetchLeads(page - 1)}
                disabled={page <= 1}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-40 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => fetchLeads(page + 1)}
                disabled={page >= totalPages}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white disabled:opacity-40 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Export Columns Modal */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f172a] border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl">
            <div>
              <h3 className="text-base font-bold text-white">Select Columns to Export</h3>
              <p className="text-xs text-slate-400 mt-1">
                Choose which fields appear in your CSV. Phone numbers will be escaped to prevent scientific notation.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-60 overflow-y-auto pr-1">
              {availableColumns.map((col) => {
                const isSelected = selectedColumns.includes(col.key);
                return (
                  <button
                    key={col.key}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setSelectedColumns(selectedColumns.filter((k) => k !== col.key));
                      } else {
                        setSelectedColumns([...selectedColumns, col.key]);
                      }
                    }}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition ${
                      isSelected
                        ? 'bg-sky-500/10 border-sky-500/40 text-sky-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{col.label}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsExportModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-sky-500/20 transition"
              >
                Download CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
