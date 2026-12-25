import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Sale } from '@/models/Sale';
import { Product } from '@/models/Product';

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const { id } = await ctx.params;
  const body = await req.json();
  const nextStatus = String(body.status || '').toUpperCase();

  await connectDB();
  const sale = await Sale.findOne({ _id: id, shopId: auth.session.shopId });
  if (!sale) return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });

  if (nextStatus === 'REFUNDED' && sale.status !== 'REFUNDED') {
    for (const item of sale.items) {
      await Product.findOneAndUpdate(
        { _id: item.productId, shopId: auth.session.shopId },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  sale.status = nextStatus as typeof sale.status;
  await sale.save();
  return NextResponse.json({ sale });
}
