import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { Shop } from '@/models/Shop';
import { createSessionToken, setSessionCookie, verifyPassword } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!username || !password) {
      return NextResponse.json({ error: 'Username and password are required' }, { status: 400 });
    }

    await connectDB();

    const user = await User.findOne({ username });
    if (!user || !user.isActive) {
      return NextResponse.json({ error: 'Invalid credentials or inactive account' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    let shopName: string | undefined;
    let shopStatus: string | undefined;
    let subscriptionExpiry: Date | null = null;

    if (user.role !== 'SUPER_ADMIN' && user.shopId) {
      const shop = await Shop.findById(user.shopId).lean();
      if (!shop) {
        return NextResponse.json({ error: 'Associated shop not found' }, { status: 403 });
      }
      shopName = shop.name;
      shopStatus = shop.status;
      subscriptionExpiry = shop.subscriptionExpiry;

      if (shop.status === 'SUSPENDED') {
        return NextResponse.json(
          { error: 'This shop account is suspended. Please contact K POS support.' },
          { status: 403 }
        );
      }

      if (shop.plan !== 'LIFETIME' && shop.subscriptionExpiry && new Date(shop.subscriptionExpiry) < new Date()) {
        if (shop.status === 'ACTIVE') {
          await Shop.findByIdAndUpdate(shop._id, { status: 'EXPIRED' });
          shopStatus = 'EXPIRED';
        }
      }
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = await createSessionToken({
      userId: String(user._id),
      username: user.username,
      fullName: user.fullName,
      role: user.role,
      shopId: user.shopId ? String(user.shopId) : undefined,
      shopName,
    });

    const res = NextResponse.json({
      user: {
        userId: String(user._id),
        username: user.username,
        fullName: user.fullName,
        role: user.role,
        shopId: user.shopId ? String(user.shopId) : undefined,
        shopName,
        shopStatus,
        subscriptionExpiry,
      },
    });
    setSessionCookie(res, token);
    return res;
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Login failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
