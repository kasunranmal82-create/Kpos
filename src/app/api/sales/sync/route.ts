import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Sale } from '@/models/Sale';
import { Product } from '@/models/Product';
import { generateInvoiceNo } from '@/lib/utils';

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const body = await req.json();
  const sales = Array.isArray(body.sales) ? body.sales : [];
  await connectDB();

  let synced = 0;
  for (const s of sales) {
    if (s.clientOfflineId) {
      const exists = await Sale.findOne({
        shopId: auth.session.shopId,
        clientOfflineId: s.clientOfflineId,
      });
      if (exists) {
        synced++;
        continue;
      }
    }

    const totalCost = (s.items || []).reduce(
      (sum: number, i: { costPrice?: number; quantity?: number }) =>
        sum + Number(i.costPrice || 0) * Number(i.quantity || 1),
      0
    );

    await Sale.create({
      shopId: auth.session.shopId,
      invoiceNo: generateInvoiceNo('OFF'),
      clientOfflineId: s.clientOfflineId,
      cashierId: auth.session.userId,
      cashierName: auth.session.fullName,
      customerId: s.customerId || null,
      customerName: s.customerName || 'Walk-in Customer',
      customerPhone: s.customerPhone || '',
      deliveryAddress: s.deliveryAddress || '',
      items: s.items || [],
      subtotal: Number(s.subtotal || 0),
      discountTotal: Number(s.discountTotal || 0),
      taxTotal: Number(s.taxTotal || 0),
      grandTotal: Number(s.grandTotal || 0),
      totalCost,
      grossProfit: Number(s.grandTotal || 0) - Number(s.taxTotal || 0) - totalCost,
      paidAmount: Number(s.paidAmount || 0),
      changeAmount: Number(s.changeAmount || 0),
      paymentMethod: s.paymentMethod || 'CASH',
      status: s.paymentMethod === 'COD' ? 'PENDING_COD' : 'COMPLETED',
      notes: s.notes || 'Synced from offline mode',
    });

    for (const item of s.items || []) {
      await Product.findOneAndUpdate(
        { _id: item.productId, shopId: auth.session.shopId },
        { $inc: { stock: -Number(item.quantity || 1) } }
      );
    }
    synced++;
  }

  return NextResponse.json({ ok: true, synced });
}
