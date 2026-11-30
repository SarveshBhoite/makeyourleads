'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Users,
  Coins,
  Search,
  PlusCircle,
  RefreshCw,
  LogOut,
  CheckCircle2,
  XCircle,
  IndianRupee,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';

interface UserItem {
  id: string;
  name: string;
  email: string;
  role: string;
  creditsBalance: number;
  isActive: boolean;
  createdAt: string;
  _count: {
    leads: number;
  };
}

interface PurchaseItem {
  id: string;
  userId: string;
  amount: number;
  amountInr: number;
  description: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
}

export default function SuperAdminDashboard() {
  const router = useRouter();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [purchases, setPurchases] = useState<PurchaseItem[]>([]);
  const [totalLeads, setTotalLeads] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalConsumed, setTotalConsumed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'CLIENTS' | 'FINANCE'>('CLIENTS');
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 50;

  // Top-up modal
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [creditAmount, setCreditAmount] = useState('700');
  const [topupLoading, setTopupLoading] = useState(false);
  const [topupSuccess, setTopupSuccess] = useState('');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
        setTotalLeads(data.totalSystemLeads);
        setTotalRevenue(data.totalRevenueInr || 0);
        setTotalConsumed(data.totalCreditsConsumed || 0);
        setPurchases(data.purchases || []);
      } else {
        router.push('/dashboard');
      }
    } catch {
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleAdjustCredits = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setTopupLoading(true);
    setTopupSuccess('');

    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: selectedUser.id,
          creditAmount: parseInt(creditAmount, 10),
          reason: `Admin Grant of ${creditAmount} credits`,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setTopupSuccess(`Granted! New balance: ${data.creditsBalance.toLocaleString()} Credits`);
        await fetchAdminData();
        setTimeout(() => setSelectedUser(null), 1200);
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setTopupLoading(false);
    }
  };

  const handleToggleStatus = async (userItem: UserItem) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUserId: userItem.id,
          action: 'TOGGLE_STATUS',
        }),
      });
      const data = await res.json();
      if (data.success) {
        fetchAdminData();
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const filteredPurchases = purchases.filter((p) => {
    const q = search.toLowerCase();
    return (
      (p.user?.name || '').toLowerCase().includes(q) ||
      (p.user?.email || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q)
    );
  });

  const totalClientPages = Math.max(1, Math.ceil(filteredUsers.length / ITEMS_PER_PAGE));
  const paginatedUsers = filteredUsers.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const totalFinancePages = Math.max(1, Math.ceil(filteredPurchases.length / ITEMS_PER_PAGE));
  const paginatedPurchases = filteredPurchases.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#0B132B] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-5 border-b border-slate-200 flex items-center justify-between">
          <Link href="/admin">
            <Image
              src="/fulllogo.png"
              alt="MakeYourLeads"
              width={150}
              height={34}
              className="h-7 w-auto object-contain"
              priority
            />
          </Link>
          <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
            ADMIN
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
            Platform Monitor
          </div>
          <button
            onClick={() => {
              setActiveTab('CLIENTS');
              setPage(1);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition ${
              activeTab === 'CLIENTS'
                ? 'bg-[#0B132B] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B132B]'
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Clients &amp; Credits</span>
            <span className={`ml-auto font-mono text-[11px] ${activeTab === 'CLIENTS' ? 'text-slate-300' : 'text-slate-400'}`}>
              {users.length}
            </span>
          </button>

          <button
            onClick={() => {
              setActiveTab('FINANCE');
              setPage(1);
            }}
            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-semibold transition ${
              activeTab === 'FINANCE'
                ? 'bg-[#0B132B] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-[#0B132B]'
            }`}
          >
            <IndianRupee className="h-4 w-4" />
            <span>Transactions</span>
            <span className={`ml-auto font-mono text-[11px] ${activeTab === 'FINANCE' ? 'text-slate-300' : 'text-slate-400'}`}>
              {purchases.length}
            </span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="p-3.5 rounded-lg bg-[#0B132B] text-white">
            <div className="text-[11px] text-slate-300 mb-1">Total Platform Revenue</div>
            <div className="font-mono text-xl font-bold text-emerald-400">
              ₹{totalRevenue.toLocaleString()}
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full py-2 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition flex items-center justify-center gap-2"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-40 bg-white border-b border-slate-200 px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Image src="/fulllogo.png" alt="MakeYourLeads" width={135} height={30} className="h-7 w-auto object-contain" priority />
          <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
            ADMIN
          </span>
        </div>
        <button
          onClick={handleLogout}
          className="p-1.5 rounded border border-slate-200 text-slate-600"
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-extrabold text-[#0B132B]">
                {activeTab === 'CLIENTS' ? 'Client Accounts & Credits' : 'Payment Transactions Ledger'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Super Admin overview — platform revenue, credit consumption, and account access
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex lg:hidden rounded-md border border-slate-200 bg-white p-0.5">
                <button
                  onClick={() => {
                    setActiveTab('CLIENTS');
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-semibold ${
                    activeTab === 'CLIENTS' ? 'bg-[#0B132B] text-white' : 'text-slate-600'
                  }`}
                >
                  Clients
                </button>
                <button
                  onClick={() => {
                    setActiveTab('FINANCE');
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded text-xs font-semibold ${
                    activeTab === 'FINANCE' ? 'bg-[#0B132B] text-white' : 'text-slate-600'
                  }`}
                >
                  Finance
                </button>
              </div>

              <button
                onClick={fetchAdminData}
                className="flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin text-blue-600' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Unified Architectural 4-Cell KPI Strip */}
          <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-slate-200">
            <div className="p-4 sm:p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-emerald-700">
                Revenue Earned
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#0B132B] mt-1">
                ₹{totalRevenue.toLocaleString()}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                Registered Clients
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#0B132B] mt-1">
                {users.filter((u) => u.role !== 'SUPER_ADMIN').length}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-blue-700">
                Total Leads Scraped
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#0B132B] mt-1">
                {totalLeads.toLocaleString()}
              </div>
            </div>
            <div className="p-4 sm:p-5">
              <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500">
                Credits Consumed
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#0B132B] mt-1">
                {totalConsumed.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Global Search Bar */}
          <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder={activeTab === 'CLIENTS' ? 'Search client name or email...' : 'Search client, email, or plan...'}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-[#FAFBFD] border border-slate-200 rounded-md pl-9 pr-3 py-1.5 text-xs text-[#0B132B] placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white"
              />
            </div>
            {search && (
              <button
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                className="text-xs text-slate-500 hover:text-[#0B132B] font-medium"
              >
                Clear search
              </button>
            )}
          </div>

          {/* TAB 1: Clients & Credit Management Table */}
          {activeTab === 'CLIENTS' && (
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFBFD] text-slate-500 font-mono text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Client</th>
                      <th className="py-3 px-4 font-semibold">Role</th>
                      <th className="py-3 px-4 font-semibold">Credits Balance</th>
                      <th className="py-3 px-4 font-semibold">Leads Extracted</th>
                      <th className="py-3 px-4 font-semibold">Status</th>
                      <th className="py-3 px-4 font-semibold">Signed Up</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {loading ? (
                      <tr>
                        <td colSpan={7} className="text-center py-14 text-slate-500">
                          <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-blue-600" />
                          Loading client accounts...
                        </td>
                      </tr>
                    ) : paginatedUsers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-14 text-slate-500">
                          No clients found.
                        </td>
                      </tr>
                    ) : (
                      paginatedUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#0B132B]">{u.name}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{u.email}</div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {u.role === 'SUPER_ADMIN' ? (
                              <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                                ADMIN
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                CLIENT
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5 font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded">
                              <Coins className="h-3 w-3" />
                              <span>{u.creditsBalance.toLocaleString()}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-mono font-semibold text-[#0B132B]">
                            {u._count.leads.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            {u.isActive ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-rose-700 font-semibold text-[11px]">
                                <XCircle className="h-3.5 w-3.5" /> Suspended
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-500">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap space-x-1.5">
                            <button
                              onClick={() => {
                                setSelectedUser(u);
                                setTopupSuccess('');
                                setCreditAmount('700');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold transition text-[11px]"
                            >
                              <PlusCircle className="h-3.5 w-3.5" />
                              <span>Grant</span>
                            </button>

                            {u.role !== 'SUPER_ADMIN' && (
                              <button
                                onClick={() => handleToggleStatus(u)}
                                className={`px-2.5 py-1.5 rounded-md font-semibold transition text-[11px] border ${
                                  u.isActive
                                    ? 'bg-white hover:bg-rose-50 text-rose-700 border-rose-200'
                                    : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}
                              >
                                {u.isActive ? 'Suspend' : 'Activate'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 py-3 bg-[#FAFBFD] border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing <span className="font-mono font-bold text-[#0B132B]">{paginatedUsers.length}</span> of{' '}
                  <span className="font-mono font-bold text-[#0B132B]">{filteredUsers.length}</span> clients (Page{' '}
                  <span className="font-mono font-bold text-[#0B132B]">{page}</span> of{' '}
                  <span className="font-mono font-bold text-[#0B132B]">{totalClientPages}</span>)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-semibold flex items-center gap-1"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="px-3 py-1.5 bg-white rounded-md font-mono font-bold text-[#0B132B] border border-slate-200">
                    {page} / {totalClientPages}
                  </span>
                  <button
                    disabled={page >= totalClientPages}
                    onClick={() => setPage((p) => Math.min(totalClientPages, p + 1))}
                    className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-semibold flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Financial Transactions Ledger */}
          {activeTab === 'FINANCE' && (
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAFBFD] text-slate-500 font-mono text-[11px] uppercase tracking-wider border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Client</th>
                      <th className="py-3 px-4 font-semibold">Plan / Description</th>
                      <th className="py-3 px-4 font-semibold">Credits Added</th>
                      <th className="py-3 px-4 font-semibold">Revenue (INR)</th>
                      <th className="py-3 px-4 font-semibold text-right">Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedPurchases.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="text-center py-14 text-slate-500">
                          No Razorpay purchases recorded yet.
                        </td>
                      </tr>
                    ) : (
                      paginatedPurchases.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/80 transition">
                          <td className="py-3 px-4">
                            <div className="font-semibold text-[#0B132B]">{p.user.name}</div>
                            <div className="text-[11px] text-slate-500 font-mono">{p.user.email}</div>
                          </td>
                          <td className="py-3 px-4 text-slate-700">{p.description}</td>
                          <td className="py-3 px-4 font-mono font-bold text-blue-700">
                            +{p.amount.toLocaleString()}
                          </td>
                          <td className="py-3 px-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded font-mono font-bold text-emerald-700 bg-emerald-50 border border-emerald-200">
                              ₹{p.amountInr.toLocaleString()}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-slate-500">
                            {new Date(p.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination Footer */}
              <div className="px-4 py-3 bg-[#FAFBFD] border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing <span className="font-mono font-bold text-[#0B132B]">{paginatedPurchases.length}</span> of{' '}
                  <span className="font-mono font-bold text-[#0B132B]">{filteredPurchases.length}</span> transactions (Page{' '}
                  <span className="font-mono font-bold text-[#0B132B]">{page}</span> of{' '}
                  <span className="font-mono font-bold text-[#0B132B]">{totalFinancePages}</span>)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-semibold flex items-center gap-1"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="px-3 py-1.5 bg-white rounded-md font-mono font-bold text-[#0B132B] border border-slate-200">
                    {page} / {totalFinancePages}
                  </span>
                  <button
                    disabled={page >= totalFinancePages}
                    onClick={() => setPage((p) => Math.min(totalFinancePages, p + 1))}
                    className="px-3 py-1.5 rounded-md bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed text-slate-700 font-semibold flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Grant / Adjust Credits Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-[#0B132B]/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-md w-full p-6 shadow-xl relative">
            <button
              onClick={() => setSelectedUser(null)}
              className="absolute top-4 right-4 p-1.5 rounded-md hover:bg-slate-100 text-slate-500"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="font-display text-lg font-extrabold text-[#0B132B]">Grant / Adjust Credits</h2>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Allocate credits to <span className="text-blue-700 font-semibold">{selectedUser.name}</span> ({selectedUser.email}).
            </p>

            {topupSuccess ? (
              <div className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-center font-semibold text-sm">
                {topupSuccess}
              </div>
            ) : (
              <form onSubmit={handleAdjustCredits} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Credits to Add (use negative to deduct)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    value={creditAmount}
                    onChange={(e) => setCreditAmount(e.target.value.replace(/[^0-9-]/g, ''))}
                    className="w-full bg-[#FAFBFD] border border-slate-300 rounded-md px-3.5 py-2.5 text-sm font-mono font-bold text-[#0B132B] focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                  <div className="flex items-center gap-2 mt-2">
                    {[100, 700, 2500, 10000].map((val) => (
                      <button
                        type="button"
                        key={val}
                        onClick={() => setCreditAmount(val.toString())}
                        className="flex-1 py-1.5 rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-mono font-semibold text-slate-700 transition"
                      >
                        +{val}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(null)}
                    className="px-4 py-2 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={topupLoading}
                    className="px-5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
                  >
                    {topupLoading ? 'Saving...' : 'Confirm Grant'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
