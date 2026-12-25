'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Landmark, Save } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { daysRemaining, formatLKR } from '@/lib/utils';

export default function SettingsPage() {
  const { t } = useI18n();
  const [shop, setShop] = useState({
    name: '',
    phone: '',
    address: '',
    email: '',
    industry: 'Retail',
    taxPercent: 0,
    receiptHeader: '',
    receiptFooter: '',
    plan: 'TRIAL',
    status: 'ACTIVE',
    subscriptionExpiry: '',
  });
  const [config, setConfig] = useState<{
    bankName: string;
    accountName: string;
    accountNumber: string;
    branchName: string;
    monthlyPrice: number;
    yearlyPrice: number;
    lifetimePrice: number;
  } | null>(null);
  const [payForm, setPayForm] = useState({ plan: 'MONTHLY', bankRef: '', slipNote: '' });
  const [savedMsg, setSavedMsg] = useState('');
  const [payMsg, setPayMsg] = useState('');

  useEffect(() => {
    fetch('/api/shop/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.shop) setShop(d.shop);
      });
    fetch('/api/config/public')
      .then((r) => r.json())
      .then((d) => setConfig(d));
  }, []);

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/shop/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shop),
    });
    setSavedMsg('Shop settings saved!');
    setTimeout(() => setSavedMsg(''), 3000);
  }

  async function submitPayment(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/shop/payments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payForm),
    });
    if (res.ok) {
      setPayMsg('Payment reference submitted! Admin will verify & activate shortly.');
      setPayForm({ plan: 'MONTHLY', bankRef: '', slipNote: '' });
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-white">{t('navSettings')}</h1>

      {/* Subscription Card */}
      <div className="glass-card rounded-2xl p-5 border border-indigo-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs text-slate-400">Current Subscription Plan</div>
          <div className="text-xl font-extrabold text-white mt-0.5">
            {shop.plan} — <span className="text-emerald-400">{shop.status}</span>
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {shop.plan === 'LIFETIME'
              ? 'Lifetime Access (No Expiry)'
              : shop.subscriptionExpiry
              ? `${daysRemaining(shop.subscriptionExpiry)} days remaining (Expires ${new Date(shop.subscriptionExpiry).toLocaleDateString()})`
              : 'Awaiting activation'}
          </div>
        </div>
      </div>

      {/* Shop Settings */}
      <form onSubmit={saveSettings} className="glass-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-white">Shop Profile & Receipt Settings</h2>
          {savedMsg && <span className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" />{savedMsg}</span>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="text-xs text-slate-400 font-semibold">{t('shopName')}</label>
            <input value={shop.name} onChange={(e) => setShop({ ...shop, name: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-semibold">{t('phone')}</label>
            <input value={shop.phone} onChange={(e) => setShop({ ...shop, phone: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-semibold">Address</label>
            <input value={shop.address} onChange={(e) => setShop({ ...shop, address: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-semibold">VAT / Tax (%)</label>
            <input type="number" min={0} max={100} value={shop.taxPercent} onChange={(e) => setShop({ ...shop, taxPercent: Number(e.target.value) })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-semibold">Receipt Header</label>
            <input value={shop.receiptHeader} onChange={(e) => setShop({ ...shop, receiptHeader: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-semibold">Receipt Footer</label>
            <input value={shop.receiptFooter} onChange={(e) => setShop({ ...shop, receiptFooter: e.target.value })} className="mt-1 w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white" />
          </div>
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold inline-flex items-center gap-2">
          <Save className="w-4 h-4" />
          {t('save')}
        </button>
      </form>

      {/* Renew Subscription / Bank Transfer */}
      <form onSubmit={submitPayment} className="glass-card rounded-2xl p-5 border border-emerald-500/30 space-y-4">
        <div className="flex items-center gap-2 text-emerald-400 font-bold">
          <Landmark className="w-5 h-5" />
          Renew / Upgrade Subscription ({t('bankDetails')})
        </div>
        {config && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm bg-slate-900/80 p-4 rounded-xl border border-slate-800">
            <div>Bank: <b className="text-white">{config.bankName}</b></div>
            <div>Branch: <b className="text-white">{config.branchName}</b></div>
            <div>Account Name: <b className="text-white">{config.accountName}</b></div>
            <div>Account No: <b className="text-emerald-300 font-mono">{config.accountNumber}</b></div>
          </div>
        )}
        {payMsg && <div className="text-xs text-emerald-400 font-semibold">{payMsg}</div>}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select value={payForm.plan} onChange={(e) => setPayForm({ ...payForm, plan: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white">
            <option value="MONTHLY">Monthly — {formatLKR(config?.monthlyPrice ?? 1500)}</option>
            <option value="YEARLY">Yearly — {formatLKR(config?.yearlyPrice ?? 15000)}</option>
            <option value="LIFETIME">Lifetime — {formatLKR(config?.lifetimePrice ?? 45000)}</option>
          </select>
          <input required value={payForm.bankRef} onChange={(e) => setPayForm({ ...payForm, bankRef: e.target.value })} placeholder={t('bankRef')} className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          <input value={payForm.slipNote} onChange={(e) => setPayForm({ ...payForm, slipNote: e.target.value })} placeholder="Depositor name / note" className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">
          Submit Payment for Verification
        </button>
      </form>
    </div>
  );
}
