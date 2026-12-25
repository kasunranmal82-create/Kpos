'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { formatLKR } from '@/lib/utils';

interface Expense {
  _id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  note?: string;
}

export default function ExpensesPage() {
  const { t } = useI18n();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [form, setForm] = useState({ title: '', category: 'Utilities', amount: '', note: '' });

  async function load() {
    const res = await fetch('/api/expenses');
    const data = await res.json();
    setExpenses(data.expenses || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, amount: Number(form.amount) }),
    });
    setForm({ title: '', category: 'Utilities', amount: '', note: '' });
    load();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    load();
  }

  const total = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-white">{t('navExpenses')}</h1>
        <div className="glass-card px-4 py-2 rounded-xl text-sm">
          Total: <b className="text-rose-400">{formatLKR(total)}</b>
        </div>
      </div>

      <form onSubmit={handleAdd} className="glass-card rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input
          required
          placeholder="Expense title (e.g., Electricity)"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
        />
        <select
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
          className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
        >
          <option>Utilities</option>
          <option>Rent</option>
          <option>Salaries</option>
          <option>Transport</option>
          <option>Maintenance</option>
          <option>General</option>
        </select>
        <input
          required
          type="number"
          min={1}
          placeholder="Amount (LKR)"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
        />
        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add
        </button>
      </form>

      <div className="glass-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
            <tr>
              <th className="p-3.5">Title</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Date</th>
              <th className="p-3.5">Amount</th>
              <th className="p-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {expenses.map((ex) => (
              <tr key={ex._id}>
                <td className="p-3.5 font-semibold text-white">{ex.title}</td>
                <td className="p-3.5 text-slate-300">{ex.category}</td>
                <td className="p-3.5 text-slate-400 text-xs">{new Date(ex.date).toLocaleDateString()}</td>
                <td className="p-3.5 font-bold text-rose-400">{formatLKR(ex.amount)}</td>
                <td className="p-3.5 text-right">
                  <button onClick={() => handleDelete(ex._id)} className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr>
                <td colSpan={5} className="p-10 text-center text-slate-500">No expenses recorded yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
