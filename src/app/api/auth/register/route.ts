import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { Shop, type ShopPlan } from '@/models/Shop';
import { User } from '@/models/User';
import { Payment } from '@/models/Payment';
import { SystemConfig } from '@/models/SystemConfig';
import { createSessionToken, hashPassword, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const shopName = String(body.shopName || '').trim();
    const ownerName = String(body.ownerName || '').trim();
    const phone = String(body.phone || '').trim();
    const address = String(body.address || '').trim();
    const industry = String(body.industry || 'Retail').trim();
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const plan = (String(body.plan || 'TRIAL').toUpperCase() as ShopPlan);
    const bankRef = String(body.bankRef || '').trim();
    const slipNote = String(body.slipNote || '').trim();

    if (!shopName || !ownerName || !phone || !username || !password) {
      return NextResponse.json({ error: 'All required fields must be filled' }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ username });
    if (existing) {
      return NextResponse.json({ error: 'Username is already taken' }, { status: 409 });
    }

    let config = await SystemConfig.findOne({ key: 'GLOBAL' }).lean();
    if (!config) {
      config = (await SystemConfig.create({ key: 'GLOBAL' })).toObject();
    }

    const isTrial = plan === 'TRIAL';
    const trialDays = config.trialDays || 7;
    const expiry = isTrial ? new Date(Date.now() + trialDays * 24 * 60 * 60 * 1000) : null;

    const shop = await Shop.create({
      name: shopName,
      ownerName,
      phone,
      address,
      industry,
      plan,
      status: isTrial ? 'ACTIVE' : 'PENDING',
      subscriptionExpiry: expiry,
    });

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      username,
      passwordHash,
      fullName: ownerName,
      phone,
      role: 'OWNER',
      shopId: shop._id,
      isActive: true,
    });

    if (!isTrial && bankRef) {
      const amountMap: Record<ShopPlan, number> = {
        TRIAL: 0,
        MONTHLY: config.monthlyPrice,
        YEARLY: config.yearlyPrice,
        LIFETIME: config.lifetimePrice,
      };
      await Payment.create({
        shopId: shop._id,
        shopName: shop.name,
        plan,
        amount: amountMap[plan] ?? 0,
        bankRef,
        slipNote,
        status: 'PENDING',
      });
    }

    const token = await createSessionToken({
      userId: String(user._id),
      username: user.username,
      fullName: user.fullName,
      role: 'OWNER',
      shopId: String(shop._id),
      shopName: shop.name,
    });

    const res = NextResponse.json(
      {
        ok: true,
        shop: { id: String(shop._id), name: shop.name, status: shop.status, plan: shop.plan },
        user: { userId: String(user._id), username: user.username, role: 'OWNER' },
      },
      { status: 201 }
    );
    setSessionCookie(res, token);
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Registration failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
