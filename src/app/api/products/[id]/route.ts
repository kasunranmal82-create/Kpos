import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Product } from '@/models/Product';

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const { id } = await ctx.params;
  const body = await req.json();
  await connectDB();

  const updated = await Product.findOneAndUpdate(
    { _id: id, shopId: auth.session.shopId },
    {
      $set: {
        name: String(body.name || '').trim(),
        nameSi: String(body.nameSi || '').trim(),
        sku: String(body.sku || '').trim(),
        barcode: String(body.barcode || '').trim(),
        category: String(body.category || 'General').trim(),
        costPrice: Number(body.costPrice || 0),
        sellPrice: Number(body.sellPrice || 0),
        stock: Number(body.stock || 0),
        minStockAlert: Number(body.minStockAlert ?? 5),
        unit: String(body.unit || 'pcs').trim(),
        expiryDate: body.expiryDate ? new Date(body.expiryDate) : null,
      },
    },
    { new: true }
  );

  if (!updated) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json({ product: updated });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const { id } = await ctx.params;
  await connectDB();

  await Product.findOneAndUpdate(
    { _id: id, shopId: auth.session.shopId },
    { $set: { isActive: false } }
  );
  return NextResponse.json({ ok: true });
}
