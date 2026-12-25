import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/mongodb';
import { Shop } from '@/models/Shop';

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  let shop = null;
  if (session.shopId) {
    await connectDB();
    shop = await Shop.findById(session.shopId).lean();
  }

  return NextResponse.json({ user: session, shop });
}
