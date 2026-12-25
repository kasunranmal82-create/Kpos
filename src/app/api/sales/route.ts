import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Sale } from '@/models/Sale';
import { Product } from '@/models/Product';
import { Customer } from '@/models/Customer';
import { CreditLedger } from '@/models/CreditLedger';
import { generateInvoiceNo } from '@/lib/utils';

export async function GET(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  await connectDB();
  const status = req.nextUrl.searchParams.get('status') || '';
  const limit = Math.min(200, Number(req.nextUrl.searchParams.get('limit') || 100));

  const filter: Record<string, unknown> = { shopId: auth.session.shopId };
  if (status && status !== 'ALL') {
    filter.status = status;
  }

  const sales = await Sale.find(filter).sort({ createdAt: -1 }).limit(limit).lean();
  return NextResponse.json({ sales });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
    }

    await connectDB();

    const shopId = auth.session.shopId;
    let totalCost = 0;
    const cleanItems = items.map((it: Record<string, unknown>) => {
      const qty = Number(it.quantity || 1);
      const unitPrice = Number(it.unitPrice || 0);
      const costPrice = Number(it.costPrice || 0);
      const discount = Number(it.discount || 0);
      totalCost += costPrice * qty;
      return {
        productId: String(it.productId),
        name: String(it.name || 'Item'),
        sku: String(it.sku || ''),
        quantity: qty,
        unitPrice,
        costPrice,
        discount,
        total: Math.max(0, unitPrice * qty - discount),
      };
    });

    const subtotal = Number(body.subtotal ?? cleanItems.reduce((s: number, i: { total: number }) => s + i.total, 0));
    const discountTotal = Number(body.discountTotal || 0);
    const taxTotal = Number(body.taxTotal || 0);
    const grandTotal = Number(body.grandTotal ?? Math.max(0, subtotal - discountTotal + taxTotal));
    const grossProfit = grandTotal - taxTotal - totalCost;
    const paymentMethod = body.paymentMethod || 'CASH';
    const status = paymentMethod === 'COD' ? 'PENDING_COD' : 'COMPLETED';

    const sale = await Sale.create({
      shopId,
      invoiceNo: generateInvoiceNo('KPOS'),
      clientOfflineId: body.clientOfflineId || undefined,
      cashierId: auth.session.userId,
      cashierName: auth.session.fullName,
      customerId: body.customerId || null,
      customerName: body.customerName || 'Walk-in Customer',
      customerPhone: body.customerPhone || '',
      deliveryAddress: body.deliveryAddress || '',
      items: cleanItems,
      subtotal,
      discountTotal,
      taxTotal,
      grandTotal,
      totalCost,
      grossProfit,
      paidAmount: Number(body.paidAmount ?? grandTotal),
      changeAmount: Number(body.changeAmount || 0),
      paymentMethod,
      status,
      notes: body.notes || '',
    });

    // Deduct stock for each item
    for (const item of cleanItems) {
      await Product.findOneAndUpdate(
        { _id: item.productId, shopId },
        { $inc: { stock: -item.quantity } }
      );
    }

    // Update customer stats / credit (Khata)
    if (body.customerId) {
      const inc: Record<string, number> = {
        totalSpent: grandTotal,
        loyaltyPoints: Math.floor(grandTotal / 100),
      };
      if (paymentMethod === 'CREDIT') {
        inc.creditBalance = grandTotal;
      }
      const customer = await Customer.findOneAndUpdate(
        { _id: body.customerId, shopId },
        { $inc: inc },
        { new: true }
      );

      if (customer && paymentMethod === 'CREDIT') {
        await CreditLedger.create({
          shopId,
          customerId: customer._id,
          type: 'CHARGE',
          amount: grandTotal,
          balanceAfter: customer.creditBalance,
          reference: sale.invoiceNo,
          note: 'Credit sale invoice',
          createdBy: auth.session.fullName,
        });
      }
    }

    return NextResponse.json({ sale }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Sale failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
