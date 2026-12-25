import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Shop } from '@/models/Shop';

export async function GET() {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  await connectDB();
  const shop = await Shop.findById(auth.session.shopId).lean();
  return NextResponse.json({ shop });
}

export async function PUT(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  const body = await req.json();
  await connectDB();
  const shop = await Shop.findByIdAndUpdate(
    auth.session.shopId,
    {
      $set: {
        name: String(body.name || '').trim(),
        phone: String(body.phone || '').trim(),
        address: String(body.address || '').trim(),
        email: String(body.email || '').trim(),
        industry: String(body.industry || 'Retail'),
        taxPercent: Number(body.taxPercent || 0),
        receiptHeader: String(body.receiptHeader || ''),
        receiptFooter: String(body.receiptFooter || ''),
      },
    },
    { new: true }
  );
  return NextResponse.json({ shop });
}
