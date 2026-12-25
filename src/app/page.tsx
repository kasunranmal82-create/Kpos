'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Globe,
  Landmark,
  Layers,
  Printer,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Truck,
  Users,
  WifiOff,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { formatLKR } from '@/lib/utils';

interface PublicConfig {
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName: string;
  whatsappSupport: string;
  monthlyPrice: number;
  yearlyPrice: number;
  lifetimePrice: number;
  trialDays: number;
  announcement: string;
}

const FEATURES = [
  {
    icon: Zap,
    titleEn: 'Ultra-Fast Counter Billing',
    titleSi: 'අධි වේගවත් බිල් දැමීම',
    descEn: 'Barcode scanner ready, touch-friendly checkout with instant discounts, VAT, & cash balance.',
    descSi: 'බාර්කෝඩ් ස්කෑනර් සහ ටච් තිරයට ගැළපෙන වේගවත් බිල් දැමීම, වට්ටම් සහ VAT සමඟ.',
    color: 'from-indigo-500 to-blue-500',
  },
  {
    icon: WifiOff,
    titleEn: 'Offline-Resilient Auto-Sync',
    titleSi: 'Internet නැතිවත් බිල් දමන්න',
    descEn: 'Keep billing when internet drops. Bills queue locally & auto-sync to MongoDB once back online.',
    descSi: 'අන්තර්ජාලය නැති වූ විටත් බිල් දමන්න. නැවත සම්බන්ධ වූ විට ස්වයංක්‍රීයව Sync වේ.',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Smartphone,
    titleEn: 'Phone, Tablet & PC Ready',
    titleSi: 'දුරකථනයෙන් හා පරිගණකයෙන්',
    descEn: 'Monitor sales, stock, and profit from anywhere on your mobile phone just like LKPOS.',
    descSi: 'ඕනෑම තැනක සිට ඔබේ දුරකථනයෙන්ම විකුණුම් සහ ලාභය බලාගන්න.',
    color: 'from-violet-500 to-purple-500',
  },
  {
    icon: CreditCard,
    titleEn: 'Customer Credit (Khata) Book',
    titleSi: 'ණය පොත (Khata) සහ Loyalty',
    descEn: 'Replace manual credit notebooks with digital balances, limits, repayments & loyalty points.',
    descSi: 'ණයට දෙන පාරිභෝගිකයින්ගේ ශේෂය, සීමාවන් සහ ගෙවීම් පහසුවෙන් සටහන් කරන්න.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    icon: Truck,
    titleEn: 'COD & Delivery Tracking',
    titleSi: 'COD ඇණවුම් කළමනාකරණය',
    descEn: 'Track Cash on Delivery orders from pending to delivered with customer phone & address.',
    descSi: 'Cash on Delivery ඇණවුම් සහ බෙදාහැරීම් තත්ත්වයන් පහසුවෙන් හඹා යන්න.',
    color: 'from-cyan-500 to-sky-500',
  },
  {
    icon: Layers,
    titleEn: 'Suppliers, GRN & Expenses',
    titleSi: 'සැපයුම්කරුවන්, GRN සහ වියදම්',
    descEn: 'Stock-in via GRN auto-updates inventory. Track daily expenses for TRUE Net Profit reports.',
    descSi: 'GRN හරහා තොග යාවත්කාලීන කර, දෛනික වියදම් අඩු කර සැබෑ ශුද්ධ ලාභය බලන්න.',
    color: 'from-rose-500 to-pink-500',
  },
  {
    icon: Printer,
    titleEn: '58mm / 80mm Thermal Receipts',
    titleSi: 'Thermal රිසිට්පත් මුද්‍රණය',
    descEn: 'Clean, customizable thermal receipts with your shop logo, VAT, header, and footer.',
    descSi: 'ඔබේ වෙළඳසැලේ නම, ලිපිනය සහ විස්තර සමඟ පැහැදිලි රිසිට්පත් මුද්‍රණය කරන්න.',
    color: 'from-fuchsia-500 to-purple-500',
  },
  {
    icon: ShieldCheck,
    titleEn: 'Built for 2,000+ Multi-Tenant Shops',
    titleSi: 'වෙළඳසැල් 2,000+ කට සුදුසුයි',
    descEn: 'Strict MongoDB tenant isolation, indexed queries, staff roles & Super Admin SaaS billing.',
    descSi: 'වෙළඳසැල් 2,000කට වඩා ආරක්ෂිතව හා වේගවත්ව භාවිතා කළ හැකි MongoDB පද්ධතිය.',
    color: 'from-indigo-500 to-emerald-500',
  },
];

export default function LandingPage() {
  const { t, lang } = useI18n();
  const [config, setConfig] = useState<PublicConfig | null>(null);

  useEffect(() => {
    fetch('/api/config/public')
      .then((r) => r.json())
      .then((d) => setConfig(d))
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen overflow-hidden relative bg-slate-950">
      {/* Animated background orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute top-1/3 -right-40 w-[460px] h-[460px] bg-emerald-500/15 rounded-full blur-[120px] animate-pulse-slow" />
        <div className="absolute -bottom-32 left-1/3 w-[480px] h-[480px] bg-violet-600/15 rounded-full blur-[120px]" />
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-800/60 bg-slate-950/75 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Store className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-white">K POS</span>
              <span className="hidden sm:inline ml-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                PRO
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-3">
            <LanguageToggle />
            <Link
              href="/login"
              className="px-3.5 py-2 text-sm font-medium text-slate-200 hover:text-white transition"
            >
              {t('login')}
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/25 transition"
            >
              {t('register')}
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-20 lg:pt-24">
        <div className="text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs sm:text-sm font-medium mb-6"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            {t('heroBadge')}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight"
          >
            {t('heroTitle')} <span className="gradient-text">K POS</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-6 text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto"
          >
            {t('heroSub')}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/register"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-500 hover:brightness-110 text-white font-bold text-sm sm:text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition"
            >
              {t('getStarted')} ({config?.trialDays ?? 7} Days Free)
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-7 py-3.5 rounded-2xl glass-card hover:border-indigo-500/50 text-slate-100 font-semibold text-sm sm:text-base flex items-center justify-center gap-2 transition"
            >
              {t('openDemoLogin')}
            </Link>
          </motion.div>

          {/* Trust stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {[
              { value: '2,000+', label: lang === 'si' ? 'වෙළඳසැල් ධාරිතාව' : 'Shop Capacity' },
              { value: 'EN / සිං', label: lang === 'si' ? 'භාෂා දෙකම' : 'Bilingual UI' },
              { value: 'Offline+', label: lang === 'si' ? 'ස්වයංක්‍රීය Sync' : 'Auto-Sync Queue' },
              { value: '99.9%', label: lang === 'si' ? 'Cloud ආරක්ෂාව' : 'MongoDB Atlas' },
            ].map((s, i) => (
              <div key={i} className="glass-card rounded-2xl p-4 text-center">
                <div className="text-xl sm:text-2xl font-extrabold text-white">{s.value}</div>
                <div className="text-xs text-slate-400 mt-1">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Features Grid */}
        <div className="mt-24">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {lang === 'si'
                ? 'හොඳම POS පද්ධති දෙකේම සියලු විශේෂාංග එකම තැනක!'
                : 'Every Feature You Need — Combined & Upgraded'}
            </h2>
            <p className="text-slate-400 mt-2 text-sm sm:text-base">
              {lang === 'si'
                ? 'Cloud වේගය + Offline ආරක්ෂාව + සුපිරි Animation පෙනුම'
                : 'Cloud mobility + Offline billing resilience + Next-level animations'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  whileHover={{ y: -5 }}
                  className="glass-card rounded-2xl p-5 hover:border-indigo-500/40 transition-colors"
                >
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-4 shadow-lg`}
                  >
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-bold text-white text-base mb-2">
                    {lang === 'si' ? feat.titleSi : feat.titleEn}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {lang === 'si' ? feat.descSi : feat.descEn}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Pricing + Bank Details */}
        <div className="mt-24">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              {lang === 'si' ? 'සරල සහ සාධාරණ පැකේජ' : 'Simple, Transparent Pricing'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              {
                name: 'Monthly',
                nameSi: 'මාසික පැකේජය',
                price: config?.monthlyPrice ?? 1500,
                period: '/month',
                badge: '',
                features: ['Unlimited Bills', 'Barcode & Thermal Print', 'Offline Sync Queue', 'EN & සිංහල UI'],
              },
              {
                name: 'Yearly',
                nameSi: 'වාර්ෂික පැකේජය',
                price: config?.yearlyPrice ?? 15000,
                period: '/year',
                badge: 'BEST VALUE',
                features: [
                  'Everything in Monthly',
                  '2 Months Free Savings',
                  'Priority WhatsApp Support',
                  'Customer Credit & GRN',
                ],
              },
              {
                name: 'Lifetime',
                nameSi: 'ජීවිත කාලයටම (One-Time)',
                price: config?.lifetimePrice ?? 45000,
                period: ' one-time',
                badge: 'POPULAR',
                features: [
                  'Zero Monthly Fees',
                  'Full Cloud + Offline Access',
                  'Staff & Role Management',
                  'All Future Updates Free',
                ],
              },
            ].map((plan, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -6 }}
                className={`glass-card rounded-3xl p-6 flex flex-col justify-between relative ${
                  i === 1 ? 'border-indigo-500/60 shadow-indigo-500/15' : ''
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 right-6 text-[11px] font-bold px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 text-white">
                    {plan.badge}
                  </span>
                )}
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {lang === 'si' ? plan.nameSi : plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-white">{formatLKR(plan.price)}</span>
                    <span className="text-xs text-slate-400">{plan.period}</span>
                  </div>
                  <ul className="mt-6 space-y-2.5 text-sm text-slate-300">
                    {plan.features.map((f, j) => (
                      <li key={j} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  href="/register"
                  className="mt-7 w-full py-3 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white font-semibold text-sm text-center transition"
                >
                  {t('register')}
                </Link>
              </motion.div>
            ))}
          </div>

          {/* Bank Transfer Info Box */}
          {config && (
            <div className="mt-10 max-w-2xl mx-auto glass-card rounded-2xl p-6 border border-emerald-500/30">
              <div className="flex items-center gap-2.5 text-emerald-400 font-bold mb-3">
                <Landmark className="w-5 h-5" />
                {t('bankDetails')}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-slate-400">Bank: </span>
                  <span className="text-white font-semibold">{config.bankName}</span>
                </div>
                <div>
                  <span className="text-slate-400">Branch: </span>
                  <span className="text-white font-semibold">{config.branchName}</span>
                </div>
                <div>
                  <span className="text-slate-400">Account Name: </span>
                  <span className="text-white font-semibold">{config.accountName}</span>
                </div>
                <div>
                  <span className="text-slate-400">Account No: </span>
                  <span className="text-emerald-300 font-mono font-bold">{config.accountNumber}</span>
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-3 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5" />
                WhatsApp Support: <span className="text-slate-200 font-medium">{config.whatsappSupport}</span>
              </p>
            </div>
          )}
        </div>
      </section>

      <footer className="relative z-10 border-t border-slate-800/80 py-8 text-center text-xs text-slate-500">
        <div className="flex items-center justify-center gap-6 mb-2">
          <span className="flex items-center gap-1"><BarChart3 className="w-3.5 h-3.5" /> Analytics</span>
          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" /> Multi-Tenant</span>
          <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> Secure</span>
        </div>
        © {new Date().getFullYear()} K POS — Built for Sri Lankan Businesses.
      </footer>
    </div>
  );
}
