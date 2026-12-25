import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Purchase } from '@/models/Purchase';
import { Product } from '@/models/Product';
import { generateInvoiceNo } from '@/lib/utils';

export async function GET() {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  await connectDB();
  const purchases = await Purchase.find({ shopId: auth.session.shopId }).sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ purchases });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const body = await req.json();
  const productId = String(body.productId || '');
  const quantity = Number(body.quantity || 0);
  const unitCost = Number(body.unitCost || 0);

  if (!productId || quantity <= 0) {
    return NextResponse.json({ error: 'Valid product and quantity required' }, { status: 400 });
  }

  await connectDB();
  const product = await Product.findOneAndUpdate(
    { _id: productId, shopId: auth.session.shopId },
    { $inc: { stock: quantity }, ...(unitCost > 0 ? { $set: { costPrice: unitCost } } : {}) },
    { new: true }
  );

  if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

  const purchase = await Purchase.create({
    shopId: auth.session.shopId,
    grnNo: generateInvoiceNo('GRN'),
    supplierId: body.supplierId || null,
    supplierName: String(body.supplierName || 'General Supplier'),
    productId: product._id,
    productName: product.name,
    quantity,
    unitCost,
    totalCost: quantity * unitCost,
    note: String(body.note || ''),
    createdBy: auth.session.fullName,
  });

  return NextResponse.json({ purchase, product }, { status: 201 });
}
