'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { downloadCSV, formatLKR } from '@/lib/utils';

interface SaleRow {
  _id: string;
  invoiceNo: string;
  customerName: string;
  customerPhone?: string;
  deliveryAddress?: string;
  paymentMethod: string;
  grandTotal: number;
  grossProfit: number;
  status: string;
  createdAt: string;
}

export default function SalesPage() {
  const { t } = useI18n();
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [filter, setFilter] = useState('ALL');

  async function load() {
    const res = await fetch(`/api/sales?status=${filter}`);
    const data = await res.json();
    setSales(data.sales || []);
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/sales/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-white">{t('navSales')}</h1>
        <button
          onClick={() =>
            downloadCSV(
              'kpos-sales.csv',
              ['Invoice', 'Customer', 'Method', 'Total', 'Profit', 'Status', 'Date'],
              sales.map((s) => [s.invoiceNo, s.customerName, s.paymentMethod, s.grandTotal, s.grossProfit, s.status, new Date(s.createdAt).toLocaleString()])
            )
          }
          className="px-3.5 py-2 rounded-xl glass-card text-xs font-semibold text-slate-200 flex items-center gap-1.5 w-fit"
        >
          <Download className="w-4 h-4" />
          {t('exportCsv')}
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['ALL', 'COMPLETED', 'PENDING_COD', 'DELIVERED', 'REFUNDED'].map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              filter === s ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
            <tr>
              <th className="p-3.5">Invoice</th>
              <th className="p-3.5">Customer / COD</th>
              <th className="p-3.5">Method</th>
              <th className="p-3.5">{t('total')}</th>
              <th className="p-3.5">Profit</th>
              <th className="p-3.5">{t('status')}</th>
              <th className="p-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {sales.map((s) => (
              <tr key={s._id} className="hover:bg-slate-900/40">
                <td className="p-3.5 font-mono text-xs text-white font-semibold">
                  {s.invoiceNo}
                  <div className="text-[10px] text-slate-500 font-sans">
                    {new Date(s.createdAt).toLocaleString()}
                  </div>
                </td>
                <td className="p-3.5 text-slate-300">
                  <div>{s.customerName}</div>
                  {s.deliveryAddress && <div className="text-xs text-cyan-400">{s.deliveryAddress}</div>}
                </td>
                <td className="p-3.5 text-xs font-bold text-indigo-300">{s.paymentMethod}</td>
                <td className="p-3.5 font-bold text-white">{formatLKR(s.grandTotal)}</td>
                <td className="p-3.5 text-emerald-400 text-xs font-semibold">{formatLKR(s.grossProfit || 0)}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      s.status === 'COMPLETED' || s.status === 'DELIVERED'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : s.status === 'PENDING_COD'
                        ? 'bg-cyan-500/15 text-cyan-300'
                        : 'bg-rose-500/15 text-rose-300'
                    }`}
                  >
                    {s.status}
                  </span>
                </td>
                <td className="p-3.5 text-right space-x-1">
                  {s.status === 'PENDING_COD' && (
                    <button
                      onClick={() => updateStatus(s._id, 'DELIVERED')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Delivered
                    </button>
                  )}
                  {s.status !== 'REFUNDED' && (
                    <button
                      onClick={() => {
                        if (confirm('Refund invoice & restore stock?')) updateStatus(s._id, 'REFUNDED');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-300 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {sales.length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-slate-500">No invoices found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
