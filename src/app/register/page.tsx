'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Landmark, Loader2, Store } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { formatLKR } from '@/lib/utils';

interface PublicConfig {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string;
  monthlyPrice: number;
  yearlyPrice: number;
  lifetimePrice: number;
  trialDays: number;
}

export default function RegisterPage() {
  const { t } = useI18n();
  const router = useRouter();
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    shopName: '',
    ownerName: '',
    phone: '',
    address: '',
    industry: 'Retail Shop',
    username: '',
    password: '',
    plan: 'TRIAL',
    bankRef: '',
    slipNote: '',
  });

  useEffect(() => {
    fetch('/api/config/public')
      .then((r) => r.json())
      .then((d) => setConfig(d))
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 py-12 relative bg-slate-950">
      <div className="absolute top-4 right-4 z-20">
        <LanguageToggle />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl glass-card rounded-3xl p-6 sm:p-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/"
            className="w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center"
          >
            <Store className="w-6 h-6 text-white" />
          </Link>
          <div>
            <h1 className="text-xl font-extrabold text-white">{t('register')}</h1>
            <p className="text-xs text-slate-400">{t('tagline')}</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/40 text-rose-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-semibold">{t('shopName')} *</label>
              <input
                required
                value={form.shopName}
                onChange={(e) => setForm({ ...form, shopName: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 font-semibold">{t('ownerName')} *</label>
              <input
                required
                value={form.ownerName}
                onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 font-semibold">{t('phone')} *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="07X XXX XXXX"
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 font-semibold">{t('industry')}</label>
              <select
                value={form.industry}
                onChange={(e) => setForm({ ...form, industry: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none"
              >
                <option>Retail Shop</option>
                <option>Supermarket / Grocery</option>
                <option>Pharmacy</option>
                <option>Restaurant / Café</option>
                <option>Clothing / Fashion</option>
                <option>Hardware / Electronics</option>
                <option>Service Center</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-300 font-semibold">{t('username')} *</label>
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 font-semibold">{t('password')} *</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-300 font-semibold">{t('selectPlan')}</label>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'TRIAL', label: `Free Trial`, sub: `${config?.trialDays ?? 7} days` },
                { id: 'MONTHLY', label: 'Monthly', sub: formatLKR(config?.monthlyPrice ?? 1500) },
                { id: 'YEARLY', label: 'Yearly', sub: formatLKR(config?.yearlyPrice ?? 15000) },
                { id: 'LIFETIME', label: 'Lifetime', sub: formatLKR(config?.lifetimePrice ?? 45000) },
              ].map((p) => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => setForm({ ...form, plan: p.id })}
                  className={`p-3 rounded-xl border text-left transition ${
                    form.plan === p.id
                      ? 'bg-indigo-600/20 border-indigo-500 text-white'
                      : 'bg-slate-900/60 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-xs">{p.label}</div>
                  <div className="text-[11px] opacity-80 mt-0.5">{p.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {form.plan !== 'TRIAL' && (
            <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold">
                <Landmark className="w-4 h-4" />
                {t('bankDetails')}
              </div>
              {config && (
                <div className="text-xs text-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  <div>Bank: <b>{config.bankName}</b></div>
                  <div>Branch: <b>{config.branchName}</b></div>
                  <div>Account: <b>{config.accountName}</b></div>
                  <div>No: <b className="font-mono text-emerald-300">{config.accountNumber}</b></div>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <input
                  value={form.bankRef}
                  onChange={(e) => setForm({ ...form, bankRef: e.target.value })}
                  placeholder={t('bankRef')}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-emerald-500"
                />
                <input
                  value={form.slipNote}
                  onChange={(e) => setForm({ ...form, slipNote: e.target.value })}
                  placeholder="Depositor name / note"
                  className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-500 hover:brightness-110 text-white font-bold flex items-center justify-center gap-2 transition disabled:opacity-60"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            {t('register')}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold">
            {t('login')}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
