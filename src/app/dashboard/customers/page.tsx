'use client';

import { useEffect, useState } from 'react';
import { CreditCard, Plus, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { formatLKR } from '@/lib/utils';

interface Customer {
  _id: string;
  name: string;
  phone: string;
  address?: string;
  creditBalance: number;
  creditLimit: number;
  loyaltyPoints: number;
  totalSpent: number;
}

export default function CustomersPage() {
  const { t } = useI18n();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [payModal, setPayModal] = useState<Customer | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', address: '', creditLimit: 50000 });

  async function load() {
    const res = await fetch('/api/customers');
    const data = await res.json();
    setCustomers(data.customers || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function addCustomer(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setShowAdd(false);
    setForm({ name: '', phone: '', address: '', creditLimit: 50000 });
    load();
  }

  async function recordRepayment(e: React.FormEvent) {
    e.preventDefault();
    if (!payModal) return;
    await fetch('/api/customers/credit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: payModal._id,
        type: 'REPAYMENT',
        amount: Number(payAmount),
      }),
    });
    setPayModal(null);
    setPayAmount('');
    load();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">{t('navCustomers')}</h1>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      <div className="glass-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
            <tr>
              <th className="p-3.5">Customer</th>
              <th className="p-3.5">{t('phone')}</th>
              <th className="p-3.5">Total Spent</th>
              <th className="p-3.5">Loyalty Pts</th>
              <th className="p-3.5">Credit (Khata) Due</th>
              <th className="p-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="p-3.5 font-semibold text-white">{c.name}</td>
                <td className="p-3.5 text-slate-300">{c.phone}</td>
                <td className="p-3.5 text-slate-300">{formatLKR(c.totalSpent)}</td>
                <td className="p-3.5 text-indigo-300 font-bold">{c.loyaltyPoints} pts</td>
                <td className="p-3.5">
                  <span className={`font-bold ${c.creditBalance > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {formatLKR(c.creditBalance)}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  {c.creditBalance > 0 && (
                    <button
                      onClick={() => setPayModal(c)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      Settle Credit
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={6} className="p-10 text-center text-slate-500">No customers yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={addCustomer} className="glass-card rounded-3xl p-6 w-full max-w-md space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-white">Add Customer</h2>
              <button type="button" onClick={() => setShowAdd(false)} className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
            <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
            <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
            <input type="number" placeholder="Credit Limit (LKR)" value={form.creditLimit} onChange={(e) => setForm({ ...form, creditLimit: Number(e.target.value) })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm">{t('save')}</button>
          </form>
        </div>
      )}

      {payModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={recordRepayment} className="glass-card rounded-3xl p-6 w-full max-w-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-white">Credit Repayment</h2>
              <button type="button" onClick={() => setPayModal(null)} className="text-slate-400"><X className="w-5 h-5" /></button>
            </div>
            <div className="text-sm text-slate-300">
              {payModal.name} — Due: <b className="text-amber-400">{formatLKR(payModal.creditBalance)}</b>
            </div>
            <input
              type="number"
              required
              min={1}
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
              placeholder="Amount Received (LKR)"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm">
              Confirm Payment
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
