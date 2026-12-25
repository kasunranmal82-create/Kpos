'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Printer,
  Search,
  ShoppingCart,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { LanguageToggle } from '@/components/LanguageToggle';
import { formatLKR } from '@/lib/utils';
import { enqueueOfflineSale, getOfflineQueue, syncOfflineQueue } from '@/lib/offline-queue';

interface Product {
  _id: string;
  name: string;
  nameSi?: string;
  sku?: string;
  barcode?: string;
  category: string;
  costPrice: number;
  sellPrice: number;
  stock: number;
  unit: string;
}

interface Customer {
  _id: string;
  name: string;
  phone: string;
  creditBalance: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface ShopInfo {
  name: string;
  phone: string;
  address: string;
  taxPercent: number;
  receiptHeader: string;
  receiptFooter: string;
}

export default function PosPage() {
  const { t, lang } = useI18n();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD' | 'CREDIT' | 'COD' | 'BANK'>('CASH');
  const [customerId, setCustomerId] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paidAmount, setPaidAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [online, setOnline] = useState(true);
  const [offlineCount, setOfflineCount] = useState(0);
  const [toast, setToast] = useState('');
  const [receiptSale, setReceiptSale] = useState<{
    invoiceNo: string;
    date: string;
    items: { name: string; qty: number; price: number; total: number }[];
    subtotal: number;
    discount: number;
    tax: number;
    grandTotal: number;
    paid: number;
    change: number;
    method: string;
    customerName: string;
  } | null>(null);

  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setOnline(navigator.onLine);
    setOfflineCount(getOfflineQueue().length);
    const onOnline = async () => {
      setOnline(true);
      const res = await syncOfflineQueue();
      setOfflineCount(res.remaining);
      if (res.synced > 0) showToast(`Synced ${res.synced} offline bill(s)!`);
    };
    const onOffline = () => setOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    Promise.all([
      fetch('/api/products').then((r) => r.json()).catch(() => ({ products: [] })),
      fetch('/api/customers').then((r) => r.json()).catch(() => ({ customers: [] })),
      fetch('/api/shop/settings').then((r) => r.json()).catch(() => ({ shop: null })),
    ]).then(([p, c, s]) => {
      setProducts(p.products || []);
      setCustomers(c.customers || []);
      setShop(s.shop || null);
      if (p.products) localStorage.setItem('kpos_cached_products', JSON.stringify(p.products));
    }).catch(() => {
      const cached = localStorage.getItem('kpos_cached_products');
      if (cached) setProducts(JSON.parse(cached));
    });

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  const categories = useMemo(() => {
    const set = new Set<string>(['ALL']);
    products.forEach((p) => set.add(p.category || 'General'));
    return Array.from(set);
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === 'ALL' || p.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.nameSi || '').toLowerCase().includes(q) ||
        (p.barcode || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
      );
    });
  }, [products, search, category]);

  function addToCart(product: Product) {
    setCart((prev) => {
      const found = prev.find((i) => i.product._id === product._id);
      if (found) {
        return prev.map((i) =>
          i.product._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((i) => (i.product._id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }

  function handleSearchKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' && search.trim()) {
      const exact = products.find(
        (p) => p.barcode === search.trim() || p.sku?.toLowerCase() === search.trim().toLowerCase()
      );
      if (exact) {
        addToCart(exact);
        setSearch('');
      }
    }
  }

  const subtotal = cart.reduce((sum, i) => sum + i.product.sellPrice * i.quantity, 0);
  const taxRate = shop?.taxPercent || 0;
  const taxable = Math.max(0, subtotal - discount);
  const taxTotal = +(taxable * (taxRate / 100)).toFixed(2);
  const grandTotal = +(taxable + taxTotal).toFixed(2);
  const numericPaid = paidAmount === '' ? grandTotal : Number(paidAmount);
  const changeAmount = Math.max(0, +(numericPaid - grandTotal).toFixed(2));

  async function completeSale() {
    if (cart.length === 0 || submitting) return;
    setSubmitting(true);

    const customer = customers.find((c) => c._id === customerId);
    const itemsPayload = cart.map((i) => ({
      productId: i.product._id,
      name: lang === 'si' && i.product.nameSi ? i.product.nameSi : i.product.name,
      sku: i.product.sku,
      quantity: i.quantity,
      unitPrice: i.product.sellPrice,
      costPrice: i.product.costPrice,
      discount: 0,
      total: +(i.product.sellPrice * i.quantity).toFixed(2),
    }));

    const payload = {
      clientOfflineId: `off_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      items: itemsPayload,
      subtotal,
      discountTotal: discount,
      taxTotal,
      grandTotal,
      paidAmount: paymentMethod === 'CREDIT' ? 0 : numericPaid,
      changeAmount: paymentMethod === 'CREDIT' ? 0 : changeAmount,
      paymentMethod,
      customerId: customer?._id,
      customerName: customer?.name || 'Walk-in Customer',
      customerPhone: customer?.phone || '',
      deliveryAddress,
    };

    const showReceipt = (invoiceNo: string) => {
      setReceiptSale({
        invoiceNo,
        date: new Date().toLocaleString('en-LK'),
        items: itemsPayload.map((i) => ({
          name: i.name,
          qty: i.quantity,
          price: i.unitPrice,
          total: i.total,
        })),
        subtotal,
        discount,
        tax: taxTotal,
        grandTotal,
        paid: payload.paidAmount,
        change: payload.changeAmount,
        method: paymentMethod,
        customerName: payload.customerName,
      });
    };

    try {
      if (!navigator.onLine) {
        enqueueOfflineSale(payload);
        setOfflineCount(getOfflineQueue().length);
        showToast(t('offlineSaved'));
        showReceipt(`OFF-${Date.now().toString().slice(-5)}`);
      } else {
        const res = await fetch('/api/sales', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Server error');
        const data = await res.json();
        showToast(t('saleSuccess'));
        showReceipt(data.sale.invoiceNo);
        // Optimistic stock update
        setProducts((prev) =>
          prev.map((p) => {
            const sold = cart.find((c) => c.product._id === p._id);
            return sold ? { ...p, stock: p.stock - sold.quantity } : p;
          })
        );
      }
      setCart([]);
      setDiscount(0);
      setPaidAmount('');
      setDeliveryAddress('');
    } catch {
      enqueueOfflineSale(payload);
      setOfflineCount(getOfflineQueue().length);
      showToast(t('offlineSaved'));
      showReceipt(`OFF-${Date.now().toString().slice(-5)}`);
      setCart([]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Top Bar */}
      <header className="h-14 px-4 border-b border-slate-800 bg-slate-950/90 backdrop-blur flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('navDashboard')}
          </Link>
          <span className="font-extrabold text-white hidden sm:inline">K POS Billing</span>
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
              online
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
            }`}
          >
            {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {online ? t('online') : t('offline')}
            {offlineCount > 0 && ` (${offlineCount})`}
          </span>
        </div>
        <LanguageToggle />
      </header>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-2xl bg-emerald-600 text-white font-semibold text-sm shadow-xl flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Split Screen */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 max-w-[1600px] w-full mx-auto">
        {/* Left: Products */}
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder={t('scanBarcode')}
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-slate-900 border border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                  category === cat
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto max-h-[calc(100vh-210px)] pr-1">
            {filtered.map((p) => (
              <motion.button
                key={p._id}
                whileTap={{ scale: 0.96 }}
                onClick={() => addToCart(p)}
                className="glass-card rounded-2xl p-3.5 text-left hover:border-indigo-500/50 transition flex flex-col justify-between min-h-[110px]"
              >
                <div>
                  <div className="font-bold text-sm text-white line-clamp-2">
                    {lang === 'si' && p.nameSi ? p.nameSi : p.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{p.category}</div>
                </div>
                <div className="flex items-end justify-between mt-3">
                  <span className="font-extrabold text-emerald-400 text-sm">
                    {formatLKR(p.sellPrice)}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      p.stock <= 5 ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {p.stock} {p.unit}
                  </span>
                </div>
              </motion.button>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full py-16 text-center text-slate-500 text-sm">
                No products found. Add products in Inventory!
              </div>
            )}
          </div>
        </div>

        {/* Right: Cart & Checkout */}
        <div className="lg:col-span-5 xl:col-span-4 glass-card rounded-3xl p-4 flex flex-col justify-between max-h-[calc(100vh-90px)]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2 font-bold text-white">
              <ShoppingCart className="w-5 h-5 text-indigo-400" />
              {t('cart')} ({cart.reduce((s, i) => s + i.quantity, 0)})
            </div>
            {cart.length > 0 && (
              <button
                onClick={() => setCart([])}
                className="text-xs text-rose-400 hover:text-rose-300 font-semibold"
              >
                {t('clearCart')}
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto py-3 space-y-2">
            {cart.length === 0 ? (
              <div className="py-14 text-center text-slate-500 text-sm">{t('emptyCart')}</div>
            ) : (
              cart.map((item) => (
                <div
                  key={item.product._id}
                  className="p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">
                      {lang === 'si' && item.product.nameSi ? item.product.nameSi : item.product.name}
                    </div>
                    <div className="text-[11px] text-slate-400">{formatLKR(item.product.sellPrice)}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => updateQty(item.product._id, -1)}
                      className="w-6 h-6 rounded-lg bg-slate-800 text-white flex items-center justify-center"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold text-white">{item.quantity}</span>
                    <button
                      onClick={() => updateQty(item.product._id, 1)}
                      className="w-6 h-6 rounded-lg bg-indigo-600 text-white flex items-center justify-center"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => updateQty(item.product._id, -item.quantity)}
                      className="ml-1 text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Checkout Controls */}
          <div className="pt-3 border-t border-slate-800 space-y-3">
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white outline-none"
            >
              <option value="">{t('selectCustomer')}</option>
              {customers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </select>

            <div className="grid grid-cols-5 gap-1">
              {(['CASH', 'CARD', 'CREDIT', 'COD', 'BANK'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-1.5 rounded-lg text-[10px] font-bold transition ${
                    paymentMethod === m
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-900 text-slate-400 border border-slate-800'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {paymentMethod === 'COD' && (
              <input
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Delivery address..."
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white outline-none"
              />
            )}

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={discount || ''}
                onChange={(e) => setDiscount(Number(e.target.value || 0))}
                placeholder={t('billDiscount')}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white outline-none"
              />
              <input
                type="number"
                min={0}
                value={paidAmount}
                onChange={(e) => setPaidAmount(e.target.value)}
                placeholder={t('paidAmount')}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white outline-none"
              />
            </div>

            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>{t('subtotal')}</span>
                <span>{formatLKR(subtotal)}</span>
              </div>
              {taxRate > 0 && (
                <div className="flex justify-between text-slate-400">
                  <span>{t('tax')} ({taxRate}%)</span>
                  <span>{formatLKR(taxTotal)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-extrabold text-white pt-1">
                <span>{t('total')}</span>
                <span className="text-emerald-400">{formatLKR(grandTotal)}</span>
              </div>
              {paymentMethod !== 'CREDIT' && (
                <div className="flex justify-between text-amber-300 font-semibold">
                  <span>{t('changeDue')}</span>
                  <span>{formatLKR(changeAmount)}</span>
                </div>
              )}
            </div>

            <button
              disabled={cart.length === 0 || submitting}
              onClick={completeSale}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-emerald-500 hover:brightness-110 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 disabled:opacity-40 transition"
            >
              <CreditCard className="w-4 h-4" />
              {submitting ? t('loading') : t('checkout')}
            </button>
          </div>
        </div>
      </div>

      {/* Thermal Receipt Modal */}
      <AnimatePresence>
        {receiptSale && (
          <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              className="bg-slate-900 border border-slate-700 rounded-3xl p-5 w-full max-w-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-white">{t('print')}</span>
                <button onClick={() => setReceiptSale(null)} className="text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div
                id="thermal-receipt"
                className="bg-white text-black p-4 rounded-xl font-mono text-[11px] space-y-2"
              >
                <div className="text-center border-b border-dashed border-black pb-2">
                  <div className="font-bold text-sm">{shop?.name || 'K POS Shop'}</div>
                  {shop?.address && <div>{shop.address}</div>}
                  {shop?.phone && <div>Tel: {shop.phone}</div>}
                  <div className="mt-1">{shop?.receiptHeader}</div>
                </div>
                <div className="flex justify-between">
                  <span>Inv: {receiptSale.invoiceNo}</span>
                  <span>{receiptSale.method}</span>
                </div>
                <div>{receiptSale.date}</div>
                <div>Cust: {receiptSale.customerName}</div>
                <div className="border-t border-b border-dashed border-black py-1.5 space-y-1">
                  {receiptSale.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>{it.name} x{it.qty}</span>
                      <span>{it.total.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-0.5 text-right">
                  <div>Subtotal: {receiptSale.subtotal.toFixed(2)}</div>
                  {receiptSale.discount > 0 && <div>Discount: -{receiptSale.discount.toFixed(2)}</div>}
                  {receiptSale.tax > 0 && <div>VAT: {receiptSale.tax.toFixed(2)}</div>}
                  <div className="font-bold text-sm">TOTAL: LKR {receiptSale.grandTotal.toFixed(2)}</div>
                  <div>Paid: {receiptSale.paid.toFixed(2)} | Bal: {receiptSale.change.toFixed(2)}</div>
                </div>
                <div className="text-center border-t border-dashed border-black pt-2 text-[10px]">
                  {shop?.receiptFooter || 'Powered by K POS'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4">
                <button
                  onClick={() => window.print()}
                  className="py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button
                  onClick={() => setReceiptSale(null)}
                  className="py-2.5 rounded-xl bg-slate-800 text-slate-200 font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
