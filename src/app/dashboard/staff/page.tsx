'use client';

import { useEffect, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface StaffMember {
  _id: string;
  username: string;
  fullName: string;
  phone?: string;
  role: string;
  isActive: boolean;
}

export default function StaffPage() {
  const { t } = useI18n();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [form, setForm] = useState({ fullName: '', username: '', password: '', phone: '', role: 'CASHIER' });
  const [msg, setMsg] = useState('');

  async function load() {
    const res = await fetch('/api/staff');
    const data = await res.json();
    setStaff(data.staff || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const res = await fetch('/api/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || 'Error adding staff');
      return;
    }
    setForm({ fullName: '', username: '', password: '', phone: '', role: 'CASHIER' });
    setMsg('Staff member added!');
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-white">{t('navStaff')}</h1>

      <form onSubmit={handleAdd} className="glass-card rounded-2xl p-5 space-y-3">
        <div className="font-bold text-white flex items-center gap-2">
          <UserPlus className="w-4 h-4 text-indigo-400" />
          Add Cashier / Manager
        </div>
        {msg && <div className="text-xs text-emerald-400">{msg}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          <input required type="password" minLength={6} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white">
            <option value="CASHIER">CASHIER</option>
            <option value="MANAGER">MANAGER</option>
          </select>
          <button type="submit" className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold">
            Add Staff
          </button>
        </div>
      </form>

      <div className="glass-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
            <tr>
              <th className="p-3.5">Name</th>
              <th className="p-3.5">Username</th>
              <th className="p-3.5">Role</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {staff.map((m) => (
              <tr key={m._id}>
                <td className="p-3.5 font-semibold text-white">{m.fullName}</td>
                <td className="p-3.5 text-slate-300 font-mono text-xs">{m.username}</td>
                <td className="p-3.5">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/20 text-indigo-300">
                    {m.role}
                  </span>
                </td>
                <td className="p-3.5 text-emerald-400 text-xs font-bold">{m.isActive ? 'ACTIVE' : 'DISABLED'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
