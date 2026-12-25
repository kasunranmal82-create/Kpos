'use client';

import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useI18n } from '@/lib/i18n';
import { downloadCSV, formatLKR } from '@/lib/utils';

interface ReportRes {
  range: {
    days: number;
    sales: number;
    grossProfit: number;
    expenses: number;
    netProfit: number;
    orders: number;
    byMethod: Record<string, number>;
  };
  trend: { date: string; sales: number; profit: number; expenses: number }[];
}

export default function ReportsPage() {
  const { t } = useI18n();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<ReportRes | null>(null);

  useEffect(() => {
    fetch(`/api/reports?days=${days}`)
      .then((r) => r.json())
      .then((d) => setData(d));
  }, [days]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-white">{t('navReports')}</h1>
        <div className="flex items-center gap-2">
          {[1, 7, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                days === d ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              {d === 1 ? 'Z-Report (Today)' : `${d} Days`}
            </button>
          ))}
          <button
            onClick={() =>
              downloadCSV(
                `kpos-report-${days}d.csv`,
                ['Date', 'Sales', 'Expenses', 'Net Profit'],
                (data?.trend || []).map((r) => [r.date, r.sales, r.expenses, r.profit])
              )
            }
            className="px-3 py-1.5 rounded-xl glass-card text-xs font-semibold text-slate-200 flex items-center gap-1"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-slate-400">Total Revenue</div>
          <div className="text-xl font-extrabold text-white mt-1">{formatLKR(data?.range?.sales || 0)}</div>
          <div className="text-[11px] text-slate-500 mt-1">{data?.range?.orders || 0} invoices</div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-slate-400">Gross Profit</div>
          <div className="text-xl font-extrabold text-indigo-400 mt-1">{formatLKR(data?.range?.grossProfit || 0)}</div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-slate-400">Expenses</div>
          <div className="text-xl font-extrabold text-rose-400 mt-1">{formatLKR(data?.range?.expenses || 0)}</div>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <div className="text-xs text-slate-400">TRUE Net Profit</div>
          <div className="text-xl font-extrabold text-emerald-400 mt-1">{formatLKR(data?.range?.netProfit || 0)}</div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <h2 className="font-bold text-white mb-4">Payment Method Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {Object.entries(data?.range?.byMethod || {}).map(([method, amount]) => (
            <div key={method} className="p-3 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-[11px] font-bold text-slate-400">{method}</div>
              <div className="text-sm font-extrabold text-white mt-1">{formatLKR(amount)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <h2 className="font-bold text-white mb-4">Daily Sales vs Profit</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.trend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px' }} />
              <Bar dataKey="sales" fill="#6366f1" radius={[6, 6, 0, 0]} name="Sales" />
              <Bar dataKey="profit" fill="#10b981" radius={[6, 6, 0, 0]} name="Net Profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
