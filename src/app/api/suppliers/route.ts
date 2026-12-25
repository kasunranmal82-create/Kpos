import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Supplier } from '@/models/Supplier';

export async function GET() {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  await connectDB();
  const suppliers = await Supplier.find({ shopId: auth.session.shopId }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ suppliers });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  const body = await req.json();
  await connectDB();
  const supplier = await Supplier.create({
    shopId: auth.session.shopId,
    name: String(body.name || '').trim(),
    phone: String(body.phone || '').trim(),
    company: String(body.company || '').trim(),
    address: String(body.address || '').trim(),
    notes: String(body.notes || '').trim(),
  });
  return NextResponse.json({ supplier }, { status: 201 });
}
