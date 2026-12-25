'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpRight,
  CreditCard,
  Package,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Link from 'next/link';
import { useI18n } from '@/lib/i18n';
import { formatLKR } from '@/lib/utils';

interface ReportData {
  today: { sales: number; grossProfit: number; expenses: number; netProfit: number; orders: number };
  inventory: { totalProducts: number; lowStockCount: number; lowStockItems: { _id: string; name: string; stock: number; minStockAlert: number }[] };
  pendingCredit: number;
  trend: { date: string; sales: number; profit: number; expenses: number }[];
  topSelling: { name: string; qty: number; revenue: number }[];
  recentSales: { _id: string; invoiceNo: string; customerName: string; grandTotal: number; paymentMethod: string; status: string; createdAt: string }[];
}

export default function DashboardPage() {
  const { t } = useI18n();
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports?days=7')
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-slate-400">{t('loading')}</div>;
  }

  const cards = [
    {
      label: t('todaySales'),
      value: formatLKR(data?.today?.sales ?? 0),
      sub: `${data?.today?.orders ?? 0} bills today`,
      icon: ShoppingBag,
      color: 'from-indigo-500 to-blue-500',
    },
    {
      label: t('todayProfit'),
      value: formatLKR(data?.today?.netProfit ?? 0),
      sub: `Expenses: ${formatLKR(data?.today?.expenses ?? 0)}`,
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-500',
    },
    {
      label: t('pendingCredit'),
      value: formatLKR(data?.pendingCredit ?? 0),
      sub: 'Khata balance due',
      icon: CreditCard,
      color: 'from-amber-500 to-orange-500',
    },
    {
      label: t('totalProducts'),
      value: String(data?.inventory?.totalProducts ?? 0),
      sub: `${data?.inventory?.lowStockCount ?? 0} low stock`,
      icon: Package,
      color: 'from-violet-500 to-purple-500',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-white">{t('navDashboard')}</h1>
          <p className="text-sm text-slate-400">{t('tagline')}</p>
        </div>
        <Link
          href="/pos"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/25"
        >
          {t('navPos')}
          <ArrowUpRight className="w-4 h-4" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="glass-card rounded-2xl p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium text-slate-400">{c.label}</div>
                  <div className="text-xl font-extrabold text-white mt-1.5">{c.value}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{c.sub}</div>
                </div>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Chart + Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-card rounded-2xl p-5">
          <h2 className="font-bold text-white mb-4">{t('revenueTrend')}</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.trend || []}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="profitGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                />
                <Area type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={2} fill="url(#salesGrad)" name="Sales" />
                <Area type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} fill="url(#profitGrad)" name="Net Profit" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              {t('lowStockAlerts')}
            </h2>
            <Link href="/dashboard/products" className="text-xs text-indigo-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-2.5">
            {(data?.inventory?.lowStockItems || []).length === 0 ? (
              <div className="text-sm text-slate-500 py-8 text-center">All stock levels are healthy.</div>
            ) : (
              data?.inventory?.lowStockItems.map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between p-3 rounded-xl bg-amber-500/10 border border-amber-500/20"
                >
                  <div className="text-sm font-medium text-white truncate">{item.name}</div>
                  <span className="text-xs font-bold text-amber-300 shrink-0 ml-2">
                    {item.stock} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Sales + Top Selling */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-white mb-4">{t('recentSales')}</h2>
          <div className="space-y-2.5">
            {(data?.recentSales || []).length === 0 ? (
              <div className="text-sm text-slate-500 py-6 text-center">No sales yet. Open POS to create your first bill!</div>
            ) : (
              data?.recentSales.map((s) => (
                <div key={s._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                  <div>
                    <div className="text-sm font-semibold text-white">{s.invoiceNo}</div>
                    <div className="text-xs text-slate-400">{s.customerName} • {s.paymentMethod}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-emerald-400">{formatLKR(s.grandTotal)}</div>
                    <div className="text-[10px] text-slate-500">{s.status}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <h2 className="font-bold text-white mb-4">{t('topSelling')}</h2>
          <div className="space-y-2.5">
            {(data?.topSelling || []).length === 0 ? (
              <div className="text-sm text-slate-500 py-6 text-center">Top products will appear after sales.</div>
            ) : (
              data?.topSelling.map((it, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-900/70 border border-slate-800/80">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center">
                      #{i + 1}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">{it.name}</div>
                      <div className="text-xs text-slate-400">{it.qty} sold</div>
                    </div>
                  </div>
                  <div className="text-sm font-bold text-white">{formatLKR(it.revenue)}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick expense button */}
      <div className="flex justify-end">
        <Link
          href="/dashboard/expenses"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white glass-card px-4 py-2 rounded-xl"
        >
          <Wallet className="w-4 h-4 text-rose-400" />
          Record Today&apos;s Expense
        </Link>
      </div>
    </div>
  );
}
