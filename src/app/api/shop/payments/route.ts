import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Payment } from '@/models/Payment';
import { Shop, type ShopPlan } from '@/models/Shop';
import { SystemConfig } from '@/models/SystemConfig';

export async function GET() {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  await connectDB();
  const payments = await Payment.find({ shopId: auth.session.shopId }).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ payments });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  const body = await req.json();
  const plan = String(body.plan || 'MONTHLY').toUpperCase() as ShopPlan;
  const bankRef = String(body.bankRef || '').trim();
  const slipNote = String(body.slipNote || '').trim();

  if (!bankRef) {
    return NextResponse.json({ error: 'Bank reference / slip number is required' }, { status: 400 });
  }

  await connectDB();
  const [shop, config] = await Promise.all([
    Shop.findById(auth.session.shopId).lean(),
    SystemConfig.findOne({ key: 'GLOBAL' }).lean(),
  ]);
  if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  const amountMap: Record<ShopPlan, number> = {
    TRIAL: 0,
    MONTHLY: config?.monthlyPrice ?? 1500,
    YEARLY: config?.yearlyPrice ?? 15000,
    LIFETIME: config?.lifetimePrice ?? 45000,
  };

  const payment = await Payment.create({
    shopId: shop._id,
    shopName: shop.name,
    plan,
    amount: amountMap[plan] ?? 1500,
    bankRef,
    slipNote,
    status: 'PENDING',
  });

  return NextResponse.json({ payment }, { status: 201 });
}
