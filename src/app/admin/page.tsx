'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Users,
  Coins,
  ShieldCheck,
  Search,
  PlusCircle,
  RefreshCw,
  LogOut,
  CheckCircle2,
  XCircle,
  Sparkles,
  IndianRupee,
  Activity,
  Layers,
  ArrowUpRight,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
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
    <div className="min-h-screen bg-[#07090e] text-slate-100 flex flex-col font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-[#0f141f]/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image
              src="/fulllogo.png"
              alt="MakeYourLeads"
              width={180}
              height={40}
              className="h-8 w-auto object-contain"
              priority
            />
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/30">
              Admin Control Center
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchAdminData}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-white transition"
              title="Refresh Data"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin text-blue-400' : ''}`} />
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

      {/* Main Admin Content */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1 space-y-6">
        {/* Financial & Platform KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Revenue */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-slate-800 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Revenue Earned</span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <IndianRupee className="h-5 w-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-emerald-400 mt-2">
              ₹{totalRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-emerald-400" />
              <span>Razorpay direct checkout payments</span>
            </div>
          </div>

          {/* Total Client Accounts */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Registered Clients</span>
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-white mt-2">
              {users.filter((u) => u.role === 'CLIENT').length}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Active platform subscribers</div>
          </div>

          {/* Total Leads Scraped by Clients */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Client Leads Scraped</span>
              <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
                <Layers className="h-5 w-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-purple-400 mt-2">
              {totalLeads.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Total database verified records</div>
          </div>

          {/* Credits Consumed */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Credits Consumed</span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <Activity className="h-5 w-5" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-400 mt-2">
              {totalConsumed.toLocaleString()}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Deducted from scrapes & exports</div>
          </div>
        </div>

        {/* Tab Switcher & Search Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#0f141f] p-4 rounded-2xl border border-slate-800">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('CLIENTS');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'CLIENTS'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                  : 'bg-[#151c2c] text-slate-400 hover:text-white'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Clients &amp; Credits ({users.length})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('FINANCE');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                activeTab === 'FINANCE'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                  : 'bg-[#151c2c] text-slate-400 hover:text-white'
              }`}
            >
              <IndianRupee className="h-3.5 w-3.5" />
              <span>Payment Transactions ({purchases.length})</span>
            </button>
          </div>

          <div className="relative sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              placeholder={activeTab === 'CLIENTS' ? 'Search client name or email...' : 'Search client, email, or plan...'}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#151c2c] border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* TAB 1: Clients & Credit Management Table */}
        {activeTab === 'CLIENTS' && (
          <div className="bg-[#0f141f] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#151c2c] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Client Name & Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Credits Balance</th>
                    <th className="py-3.5 px-4">Leads Extracted</th>
                    <th className="py-3.5 px-4">Account Status</th>
                    <th className="py-3.5 px-4">Signed Up</th>
                    <th className="py-3.5 px-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-500">
                        <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-500" />
                        Loading client accounts...
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-500">
                        No clients found.
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{u.name}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{u.email}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {u.role === 'SUPER_ADMIN' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                              SUPER ADMIN
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                              CLIENT
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 font-bold font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                            <Coins className="h-3.5 w-3.5" />
                            <span>{u.creditsBalance.toLocaleString()} Credits</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-bold text-slate-200">
                          {u._count.leads.toLocaleString()} Leads
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {u.isActive ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-[11px]">
                              <CheckCircle2 className="h-3.5 w-3.5" /> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-400 font-semibold text-[11px]">
                              <XCircle className="h-3.5 w-3.5" /> Suspended
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-slate-400">
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                          {/* Grant Credits Button */}
                          <button
                            onClick={() => {
                              setSelectedUser(u);
                              setTopupSuccess('');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 font-bold transition border border-blue-500/30 text-xs"
                          >
                            <PlusCircle className="h-3.5 w-3.5" />
                            <span>Grant Credits</span>
                          </button>

                          {/* Toggle Account Status */}
                          {u.role !== 'SUPER_ADMIN' && (
                            <button
                              onClick={() => handleToggleStatus(u)}
                              className={`px-3 py-1.5 rounded-xl font-bold transition text-xs border ${
                                u.isActive
                                  ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/30'
                                  : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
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
            <div className="px-4 py-3 bg-[#151c2c] border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>
                Showing <span className="font-bold text-white">{paginatedUsers.length}</span> of{' '}
                <span className="font-bold text-white">{filteredUsers.length}</span> clients (Page{' '}
                <span className="font-bold text-white">{page}</span> of{' '}
                <span className="font-bold text-white">{totalClientPages}</span>)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 text-xs font-semibold flex items-center gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <span className="px-3 py-1 bg-slate-900 rounded-lg text-xs font-mono font-bold text-blue-400 border border-slate-800">
                  {page} / {totalClientPages}
                </span>
                <button
                  disabled={page >= totalClientPages}
                  onClick={() => setPage((p) => Math.min(totalClientPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 text-xs font-semibold flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Financial Intelligence & Payment Transactions */}
        {activeTab === 'FINANCE' && (
          <div className="bg-[#0f141f] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#151c2c] text-slate-400 uppercase font-bold tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Client</th>
                    <th className="py-3.5 px-4">Amount Paid</th>
                    <th className="py-3.5 px-4">Credits Added</th>
                    <th className="py-3.5 px-4">Transaction Details</th>
                    <th className="py-3.5 px-4 text-right">Payment Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {purchases.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-12 text-slate-500">
                        No Razorpay payment transactions yet. Once clients purchase credit packs, they appear here.
                      </td>
                    </tr>
                  ) : (
                    paginatedPurchases.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-800/30 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-white">{p.user?.name || 'Client'}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{p.user?.email}</div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-extrabold text-emerald-400 text-sm">
                            ₹{p.amountInr.toLocaleString()}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-bold font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-lg">
                            +{p.amount.toLocaleString()} Leads
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300">
                          {p.description || 'Razorpay top-up'}
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap text-slate-400 font-mono">
                          {new Date(p.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {/* Pagination Footer */}
            <div className="px-4 py-3 bg-[#151c2c] border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>
                Showing <span className="font-bold text-white">{paginatedUsers.length}</span> of{' '}
                <span className="font-bold text-white">{filteredUsers.length}</span> clients (Page{' '}
                <span className="font-bold text-white">{page}</span> of{' '}
                <span className="font-bold text-white">{totalClientPages}</span>)
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 text-xs font-semibold flex items-center gap-1"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <span className="px-3 py-1 bg-slate-900 rounded-lg text-xs font-mono font-bold text-blue-400 border border-slate-800">
                  {page} / {totalClientPages}
                </span>
                <button
                  disabled={page >= totalClientPages}
                  onClick={() => setPage((p) => Math.min(totalClientPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-slate-300 text-xs font-semibold flex items-center gap-1"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Grant / Adjust Credits Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0f141f] border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <h2 className="text-lg font-bold text-white">Grant / Adjust Credits</h2>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Allocate credits directly to <span className="text-blue-400 font-bold">{selectedUser.name}</span> ({selectedUser.email}).
            </p>

            <form onSubmit={handleAdjustCredits} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">
                  Credit Amount to Add (or enter negative to deduct)
                </label>
                <input
                  type="number"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  className="w-full bg-[#151c2c] border border-slate-800 rounded-xl px-4 py-2.5 text-white font-mono font-bold text-sm focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              {/* Quick Amount Pills */}
              <div className="flex items-center gap-2">
                {['500', '700', '2500', '10000'].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCreditAmount(amt)}
                    className="flex-1 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-bold transition"
                  >
                    +{amt}
                  </button>
                ))}
              </div>

              {topupSuccess && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold text-center">
                  {topupSuccess}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={topupLoading}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-lg shadow-blue-600/25 disabled:opacity-50"
                >
                  {topupLoading ? 'Updating...' : 'Grant Credits Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
