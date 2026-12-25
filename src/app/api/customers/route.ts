import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Customer } from '@/models/Customer';

export async function GET() {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  await connectDB();
  const customers = await Customer.find({ shopId: auth.session.shopId }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ customers });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const body = await req.json();
  await connectDB();
  const customer = await Customer.create({
    shopId: auth.session.shopId,
    name: String(body.name || '').trim(),
    phone: String(body.phone || '').trim(),
    address: String(body.address || '').trim(),
    creditLimit: Number(body.creditLimit ?? 50000),
    notes: String(body.notes || '').trim(),
  });
  return NextResponse.json({ customer }, { status: 201 });
}
