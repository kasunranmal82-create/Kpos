'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Ban,
  CalendarPlus,
  CheckCircle2,
  Landmark,
  Save,
  Store,
  Trash2,
  TrendingUp,
  Users,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useI18n } from '@/lib/i18n';
import { daysRemaining, formatLKR } from '@/lib/utils';

interface Shop {
  _id: string;
  name: string;
  ownerName: string;
  phone: string;
  industry: string;
  plan: string;
  status: string;
  subscriptionExpiry: string | null;
  createdAt: string;
}

interface PaymentRow {
  _id: string;
  shopId: string;
  shopName: string;
  plan: string;
  amount: number;
  bankRef: string;
  slipNote?: string;
  status: string;
  createdAt: string;
}

interface Overview {
  metrics: {
    totalShops: number;
    activeShops: number;
    pendingShops: number;
    suspendedShops: number;
    expiredShops: number;
    totalRevenue: number;
    monthlyRevenue: number;
    pendingPaymentsCount: number;
    approvedPaymentsCount: number;
    totalOrders: number;
    totalUsers: number;
  };
  revenueChart: { month: string; revenue: number; count: number }[];
  shops: Shop[];
  payments: PaymentRow[];
}

export default function AdminDashboardPage() {
  const { t } = useI18n();
  const [data, setData] = useState<Overview | null>(null);
  const [tab, setTab] = useState<'overview' | 'shops' | 'payments' | 'config'>('overview');
  const [config, setConfig] = useState({
    bankName: '',
    accountName: '',
    accountNumber: '',
    branchName: '',
    whatsappSupport: '',
    monthlyPrice: 1500,
    yearlyPrice: 15000,
    lifetimePrice: 45000,
    trialDays: 7,
    announcement: '',
  });
  const [configMsg, setConfigMsg] = useState('');

  async function loadAll() {
    const [ov, cf] = await Promise.all([
      fetch('/api/admin/overview').then((r) => r.json()),
      fetch('/api/admin/config').then((r) => r.json()),
    ]);
    if (ov.metrics) setData(ov);
    if (cf.config) setConfig(cf.config);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function updateShop(id: string, payload: Record<string, unknown>) {
    await fetch(`/api/admin/shops/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    loadAll();
  }

  async function deleteShop(id: string, name: string) {
    if (!confirm(`PERMANENTLY DELETE "${name}" and ALL its data?`)) return;
    await fetch(`/api/admin/shops/${id}`, { method: 'DELETE' });
    loadAll();
  }

  async function reviewPayment(id: string, action: 'APPROVE' | 'REJECT') {
    await fetch(`/api/admin/payments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    loadAll();
  }

  async function saveConfig(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/admin/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    setConfigMsg('Bank details & pricing updated live across K POS!');
    setTimeout(() => setConfigMsg(''), 3500);
  }

  const m = data?.metrics;

  return (
    <div className="space-y-6">
      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Overview & Revenue' },
          { id: 'shops', label: `Shops (${m?.totalShops ?? 0})` },
          { id: 'payments', label: `Payments (${m?.pendingPaymentsCount ?? 0} pending)` },
          { id: 'config', label: 'Bank Details & Pricing' },
        ].map((tb) => (
          <button
            key={tb.id}
            onClick={() => setTab(tb.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
              tab === tb.id
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
            }`}
          >
            {tb.label}
          </button>
        ))}
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: t('totalRevenue'),
            value: formatLKR(m?.totalRevenue ?? 0),
            sub: `This month: ${formatLKR(m?.monthlyRevenue ?? 0)}`,
            icon: TrendingUp,
            color: 'from-emerald-500 to-teal-500',
          },
          {
            label: t('activeShops'),
            value: `${m?.activeShops ?? 0} / ${m?.totalShops ?? 0}`,
            sub: `${m?.pendingShops ?? 0} pending • ${m?.suspendedShops ?? 0} suspended`,
            icon: Store,
            color: 'from-indigo-500 to-blue-500',
          },
          {
            label: t('pendingPayments'),
            value: String(m?.pendingPaymentsCount ?? 0),
            sub: `${m?.approvedPaymentsCount ?? 0} verified payments`,
            icon: Wallet,
            color: 'from-amber-500 to-orange-500',
          },
          {
            label: 'Total Platform Usage',
            value: `${m?.totalOrders ?? 0} bills`,
            sub: `${m?.totalUsers ?? 0} shop staff users`,
            icon: Users,
            color: 'from-violet-500 to-purple-500',
          },
        ].map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card rounded-2xl p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-slate-400 font-medium">{card.label}</div>
                  <div className="text-xl font-extrabold text-white mt-1">{card.value}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{card.sub}</div>
                </div>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-white mb-4">Subscription Revenue (Last 6 Months)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.revenueChart || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} name="Revenue (LKR)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Shops Access Management Tab */}
      {tab === 'shops' && (
        <div className="glass-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3.5">Shop</th>
                <th className="p-3.5">Owner / Phone</th>
                <th className="p-3.5">Plan & Expiry</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Access Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(data?.shops || []).map((shop) => (
                <tr key={shop._id} className="hover:bg-slate-900/40">
                  <td className="p-3.5">
                    <div className="font-bold text-white">{shop.name}</div>
                    <div className="text-[11px] text-slate-400">{shop.industry}</div>
                  </td>
                  <td className="p-3.5 text-xs text-slate-300">
                    <div>{shop.ownerName}</div>
                    <div className="text-slate-400">{shop.phone}</div>
                  </td>
                  <td className="p-3.5 text-xs">
                    <div className="font-bold text-indigo-300">{shop.plan}</div>
                    <div className="text-slate-400">
                      {shop.plan === 'LIFETIME'
                        ? 'Never expires'
                        : shop.subscriptionExpiry
                        ? `${daysRemaining(shop.subscriptionExpiry)}d left`
                        : 'Pending'}
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        shop.status === 'ACTIVE'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : shop.status === 'PENDING'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {shop.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                    {shop.status !== 'ACTIVE' && (
                      <button
                        onClick={() => updateShop(shop._id, { status: 'ACTIVE', extendDays: 30 })}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t('grantAccess')}
                      </button>
                    )}
                    <button
                      onClick={() => updateShop(shop._id, { extendDays: 30 })}
                      className="px-2.5 py-1.5 rounded-lg bg-indigo-500/20 text-indigo-300 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" />
                      {t('extendDays')}
                    </button>
                    {shop.status !== 'SUSPENDED' && (
                      <button
                        onClick={() => updateShop(shop._id, { status: 'SUSPENDED' })}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        {t('suspendAccess')}
                      </button>
                    )}
                    <button
                      onClick={() => deleteShop(shop._id, shop.name)}
                      className="p-1.5 rounded-lg bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 inline-flex align-middle"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {(data?.shops || []).length === 0 && (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-slate-500">
                    No shops registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Payments Verification Tab */}
      {tab === 'payments' && (
        <div className="glass-card rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
              <tr>
                <th className="p-3.5">Shop</th>
                <th className="p-3.5">Plan</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5">Bank Ref / Slip</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Verify</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(data?.payments || []).map((pay) => (
                <tr key={pay._id} className="hover:bg-slate-900/40">
                  <td className="p-3.5 font-semibold text-white">
                    {pay.shopName}
                    <div className="text-[10px] text-slate-500">{new Date(pay.createdAt).toLocaleString()}</div>
                  </td>
                  <td className="p-3.5 text-xs font-bold text-indigo-300">{pay.plan}</td>
                  <td className="p-3.5 font-bold text-emerald-400">{formatLKR(pay.amount)}</td>
                  <td className="p-3.5 text-xs">
                    <div className="font-mono text-white font-semibold">{pay.bankRef}</div>
                    {pay.slipNote && <div className="text-slate-400">{pay.slipNote}</div>}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        pay.status === 'APPROVED'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : pay.status === 'PENDING'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {pay.status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                    {pay.status === 'PENDING' && (
                      <>
                        <button
                          onClick={() => reviewPayment(pay._id, 'APPROVE')}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Approve & Activate
                        </button>
                        <button
                          onClick={() => reviewPayment(pay._id, 'REJECT')}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-500/20 text-rose-300 text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {(data?.payments || []).length === 0 && (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-500">
                    No payment submissions yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Bank Details & Pricing Config Tab */}
      {tab === 'config' && (
        <form onSubmit={saveConfig} className="glass-card rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-white flex items-center gap-2">
              <Landmark className="w-5 h-5 text-emerald-400" />
              Bank Details & Subscription Pricing
            </h2>
            {configMsg && <span className="text-xs text-emerald-400 font-semibold">{configMsg}</span>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="text-xs text-slate-400 font-semibold">Bank Name</label>
              <input value={config.bankName} onChange={(e) => setConfig({ ...config, bankName: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">Branch Name</label>
              <input value={config.branchName} onChange={(e) => setConfig({ ...config, branchName: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">Account Holder Name</label>
              <input value={config.accountName} onChange={(e) => setConfig({ ...config, accountName: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">Account Number</label>
              <input value={config.accountNumber} onChange={(e) => setConfig({ ...config, accountNumber: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">WhatsApp Support No</label>
              <input value={config.whatsappSupport} onChange={(e) => setConfig({ ...config, whatsappSupport: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">Free Trial Days</label>
              <input type="number" value={config.trialDays} onChange={(e) => setConfig({ ...config, trialDays: Number(e.target.value) })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">Monthly Price (LKR)</label>
              <input type="number" value={config.monthlyPrice} onChange={(e) => setConfig({ ...config, monthlyPrice: Number(e.target.value) })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">Yearly Price (LKR)</label>
              <input type="number" value={config.yearlyPrice} onChange={(e) => setConfig({ ...config, yearlyPrice: Number(e.target.value) })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">Lifetime Price (LKR)</label>
              <input type="number" value={config.lifetimePrice} onChange={(e) => setConfig({ ...config, lifetimePrice: Number(e.target.value) })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
            <div>
              <label className="text-xs text-slate-400 font-semibold">System Announcement Banner</label>
              <input value={config.announcement} onChange={(e) => setConfig({ ...config, announcement: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-emerald-500 text-slate-950 font-extrabold text-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {t('updateBankDetails')}
          </button>
        </form>
      )}
    </div>
  );
}
