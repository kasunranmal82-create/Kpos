import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Product } from '@/models/Product';

export async function GET(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  await connectDB();
  const q = req.nextUrl.searchParams.get('q')?.trim() || '';
  const category = req.nextUrl.searchParams.get('category')?.trim() || '';

  const filter: Record<string, unknown> = { shopId: auth.session.shopId, isActive: true };
  if (category && category !== 'ALL') {
    filter.category = category;
  }
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { nameSi: { $regex: q, $options: 'i' } },
      { barcode: { $regex: q, $options: 'i' } },
      { sku: { $regex: q, $options: 'i' } },
    ];
  }

  const products = await Product.find(filter).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  try {
    const body = await req.json();
    await connectDB();

    const product = await Product.create({
      shopId: auth.session.shopId,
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
      isActive: true,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create product';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
