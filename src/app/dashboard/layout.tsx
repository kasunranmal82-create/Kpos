'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  UserCog,
  Wallet,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { getOfflineQueue, syncOfflineQueue } from '@/lib/offline-queue';

interface MeUser {
  username: string;
  fullName: string;
  role: string;
  shopName?: string;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { t } = useI18n();
  const [user, setUser] = useState<MeUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [online, setOnline] = useState(true);
  const [queueCount, setQueueCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});

    const updateStatus = () => {
      setOnline(navigator.onLine);
      setQueueCount(getOfflineQueue().length);
    };
    updateStatus();
    window.addEventListener('online', () => {
      updateStatus();
      handleSync();
    });
    window.addEventListener('offline', updateStatus);
    const interval = setInterval(() => setQueueCount(getOfflineQueue().length), 5000);
    return () => {
      window.removeEventListener('offline', updateStatus);
      clearInterval(interval);
    };
  }, []);

  async function handleSync() {
    if (syncing) return;
    setSyncing(true);
    const res = await syncOfflineQueue();
    setQueueCount(res.remaining);
    setSyncing(false);
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  const navItems = [
    { href: '/dashboard', label: t('navDashboard'), icon: LayoutDashboard },
    { href: '/pos', label: t('navPos'), icon: ShoppingCart, highlight: true },
    { href: '/dashboard/products', label: t('navProducts'), icon: Package },
    { href: '/dashboard/sales', label: t('navSales'), icon: Receipt },
    { href: '/dashboard/customers', label: t('navCustomers'), icon: CreditCard },
    { href: '/dashboard/suppliers', label: t('navSuppliers'), icon: Truck },
    { href: '/dashboard/expenses', label: t('navExpenses'), icon: Wallet },
    { href: '/dashboard/reports', label: t('navReports'), icon: BarChart3 },
    { href: '/dashboard/staff', label: t('navStaff'), icon: UserCog },
    { href: '/dashboard/settings', label: t('navSettings'), icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 flex items-center gap-3 border-b border-slate-800/80">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
          <Store className="w-5 h-5 text-white" />
        </div>
        <div className="min-w-0">
          <div className="font-extrabold text-white tracking-tight truncate">K POS</div>
          <div className="text-[11px] text-slate-400 truncate">{user?.shopName || 'Shop Workspace'}</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setDrawerOpen(false)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                  : item.highlight
                  ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}

        {user?.role === 'SUPER_ADMIN' && (
          <Link
            href="/admin"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-amber-300 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 mt-3"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>{t('navAdmin')}</span>
          </Link>
        )}
      </nav>

      <div className="p-3 border-t border-slate-800/80 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-slate-900/70 text-xs">
          <div className="font-semibold text-white truncate">{user?.fullName || '...'}</div>
          <div className="text-slate-400 uppercase text-[10px] tracking-wider">{user?.role || ''}</div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/15 transition"
        >
          <LogOut className="w-4 h-4" />
          {t('logout')}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-800/80 bg-slate-950/90 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 w-64 bg-slate-950 border-r border-slate-800 z-50 lg:hidden"
            >
              <button
                onClick={() => setDrawerOpen(false)}
                className="absolute top-4 right-3 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-900 text-slate-300"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${
                online
                  ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                  : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
              }`}
            >
              {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
              {online ? t('online') : t('offline')}
            </div>

            {queueCount > 0 && (
              <button
                onClick={handleSync}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {t('syncNow')} ({queueCount})
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageToggle />
            <Link
              href="/pos"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-500 text-white text-xs font-bold shadow-lg shadow-indigo-500/20"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              POS
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
