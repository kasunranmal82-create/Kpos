'use client';

import { useEffect, useState } from 'react';
import { PackagePlus, Plus } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { formatLKR } from '@/lib/utils';

interface Supplier { _id: string; name: string; phone: string; company?: string; }
interface Product { _id: string; name: string; costPrice: number; stock: number; }
interface Purchase { _id: string; grnNo: string; supplierName: string; productName: string; quantity: number; unitCost: number; totalCost: number; createdAt: string; }

export default function SuppliersPage() {
  const { t } = useI18n();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [supForm, setSupForm] = useState({ name: '', phone: '', company: '' });
  const [grnForm, setGrnForm] = useState({ supplierId: '', productId: '', quantity: 10, unitCost: 0 });

  async function load() {
    const [s, p, g] = await Promise.all([
      fetch('/api/suppliers').then((r) => r.json()),
      fetch('/api/products').then((r) => r.json()),
      fetch('/api/purchases').then((r) => r.json()),
    ]);
    setSuppliers(s.suppliers || []);
    setProducts(p.products || []);
    setPurchases(g.purchases || []);
  }

  useEffect(() => {
    load();
  }, []);

  async function addSupplier(e: React.FormEvent) {
    e.preventDefault();
    await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(supForm),
    });
    setSupForm({ name: '', phone: '', company: '' });
    load();
  }

  async function addGrn(e: React.FormEvent) {
    e.preventDefault();
    const sup = suppliers.find((s) => s._id === grnForm.supplierId);
    await fetch('/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...grnForm, supplierName: sup?.name || 'General Supplier' }),
    });
    setGrnForm({ supplierId: '', productId: '', quantity: 10, unitCost: 0 });
    load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-white">{t('navSuppliers')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={addSupplier} className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="font-bold text-white flex items-center gap-2"><Plus className="w-4 h-4 text-indigo-400" /> Add Supplier</h2>
          <input required placeholder="Supplier Name" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          <input required placeholder="Phone" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          <input placeholder="Company" value={supForm.company} onChange={(e) => setSupForm({ ...supForm, company: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          <button type="submit" className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold">Save Supplier</button>
        </form>

        <form onSubmit={addGrn} className="glass-card rounded-2xl p-5 space-y-3">
          <h2 className="font-bold text-white flex items-center gap-2"><PackagePlus className="w-4 h-4 text-emerald-400" /> GRN Stock-In</h2>
          <select value={grnForm.supplierId} onChange={(e) => setGrnForm({ ...grnForm, supplierId: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white">
            <option value="">Select Supplier (Optional)</option>
            {suppliers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
          <select required value={grnForm.productId} onChange={(e) => setGrnForm({ ...grnForm, productId: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white">
            <option value="">Select Product *</option>
            {products.map((p) => <option key={p._id} value={p._id}>{p.name} (Stock: {p.stock})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" required min={1} placeholder="Qty" value={grnForm.quantity} onChange={(e) => setGrnForm({ ...grnForm, quantity: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
            <input type="number" required min={0} placeholder="Unit Cost (LKR)" value={grnForm.unitCost} onChange={(e) => setGrnForm({ ...grnForm, unitCost: Number(e.target.value) })} className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" />
          </div>
          <button type="submit" className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold">Receive Stock (GRN)</button>
        </form>
      </div>

      <div className="glass-card rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-xs text-slate-400 uppercase">
            <tr>
              <th className="p-3.5">GRN No</th>
              <th className="p-3.5">Supplier</th>
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Qty</th>
              <th className="p-3.5">Total Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {purchases.map((p) => (
              <tr key={p._id}>
                <td className="p-3.5 font-mono text-xs text-white">{p.grnNo}</td>
                <td className="p-3.5 text-slate-300">{p.supplierName}</td>
                <td className="p-3.5 text-white font-semibold">{p.productName}</td>
                <td className="p-3.5 text-emerald-400 font-bold">+{p.quantity}</td>
                <td className="p-3.5 text-slate-300">{formatLKR(p.totalCost)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
