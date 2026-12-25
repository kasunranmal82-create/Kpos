'use client';

import { useEffect, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { downloadCSV, formatLKR } from '@/lib/utils';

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
  minStockAlert: number;
  unit: string;
  expiryDate?: string;
}

const EMPTY = {
  name: '',
  nameSi: '',
  sku: '',
  barcode: '',
  category: 'General',
  costPrice: 0,
  sellPrice: 0,
  stock: 0,
  minStockAlert: 5,
  unit: 'pcs',
  expiryDate: '',
};

export default function ProductsPage() {
  const { t } = useI18n();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY);

  async function load() {
    const res = await fetch('/api/products');
    const data = await res.json();
    setProducts(data.products || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const url = editingId ? `/api/products/${editingId}` : '/api/products';
    const method = editingId ? 'PUT' : 'POST';
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY);
    load();
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product?')) return;
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    load();
  }

  function openEdit(p: Product) {
    setEditingId(p._id);
    setForm({
      name: p.name,
      nameSi: p.nameSi || '',
      sku: p.sku || '',
      barcode: p.barcode || '',
      category: p.category,
      costPrice: p.costPrice,
      sellPrice: p.sellPrice,
      stock: p.stock,
      minStockAlert: p.minStockAlert,
      unit: p.unit,
      expiryDate: p.expiryDate ? p.expiryDate.slice(0, 10) : '',
    });
    setModalOpen(true);
  }

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.nameSi || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode || '').includes(search) ||
      (p.sku || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-white">{t('navProducts')}</h1>
        <div className="flex gap-2">
          <button
            onClick={() =>
              downloadCSV(
                'kpos-inventory.csv',
                ['Name', 'Sinhala Name', 'Category', 'Barcode', 'Cost', 'Sell', 'Stock', 'Unit'],
                products.map((p) => [p.name, p.nameSi || '', p.category, p.barcode || '', p.costPrice, p.sellPrice, p.stock, p.unit])
              )
            }
            className="px-3.5 py-2 rounded-xl glass-card text-xs font-semibold text-slate-200 flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            {t('exportCsv')}
          </button>
          <button
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY);
              setModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            {t('addProduct')}
          </button>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('search')}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-sm text-white outline-none focus:border-indigo-500"
        />
      </div>

      <div className="glass-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
            <tr>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">{t('category')}</th>
              <th className="p-3.5">{t('barcode')}</th>
              <th className="p-3.5">{t('costPrice')}</th>
              <th className="p-3.5">{t('sellPrice')}</th>
              <th className="p-3.5">{t('stockQty')}</th>
              <th className="p-3.5 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {filtered.map((p) => (
              <tr key={p._id} className="hover:bg-slate-900/50">
                <td className="p-3.5">
                  <div className="font-semibold text-white">{p.name}</div>
                  {p.nameSi && <div className="text-xs text-slate-400 font-sinhala">{p.nameSi}</div>}
                </td>
                <td className="p-3.5 text-slate-300">{p.category}</td>
                <td className="p-3.5 text-slate-400 font-mono text-xs">{p.barcode || p.sku || '-'}</td>
                <td className="p-3.5 text-slate-300">{formatLKR(p.costPrice)}</td>
                <td className="p-3.5 font-bold text-emerald-400">{formatLKR(p.sellPrice)}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      p.stock <= p.minStockAlert
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {p.stock} {p.unit}
                  </span>
                </td>
                <td className="p-3.5 text-right">
                  <button onClick={() => openEdit(p)} className="p-1.5 text-indigo-400 hover:bg-indigo-500/15 rounded-lg mr-1">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(p._id)} className="p-1.5 text-rose-400 hover:bg-rose-500/15 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-slate-500">
                  No products added yet. Click &quot;{t('addProduct')}&quot; to start.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form onSubmit={handleSave} className="glass-card rounded-3xl p-6 w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg text-white">{editingId ? t('edit') : t('addProduct')}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-300 font-semibold">{t('productName')} *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('productNameSi')}</label>
                <input
                  value={form.nameSi}
                  onChange={(e) => setForm({ ...form, nameSi: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white font-sinhala"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('category')}</label>
                <input
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('barcode')}</label>
                <input
                  value={form.barcode}
                  onChange={(e) => setForm({ ...form, barcode: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('costPrice')}</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={form.costPrice}
                  onChange={(e) => setForm({ ...form, costPrice: Number(e.target.value) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('sellPrice')} *</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  required
                  value={form.sellPrice}
                  onChange={(e) => setForm({ ...form, sellPrice: Number(e.target.value) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('stockQty')}</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('unit')}</label>
                <input
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('minStock')}</label>
                <input
                  type="number"
                  min={0}
                  value={form.minStockAlert}
                  onChange={(e) => setForm({ ...form, minStockAlert: Number(e.target.value) })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold">{t('expiryDate')}</label>
                <input
                  type="date"
                  value={form.expiryDate}
                  onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                {t('cancel')}
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">
                {t('save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
