import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { hashPassword, requireShopSession } from '@/lib/auth';
import { User } from '@/models/User';

export async function GET() {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  await connectDB();
  const staff = await User.find({ shopId: auth.session.shopId })
    .select('-passwordHash')
    .sort({ createdAt: -1 })
    .lean();
  return NextResponse.json({ staff });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  if (auth.session.role !== 'OWNER' && auth.session.role !== 'MANAGER') {
    return NextResponse.json({ error: 'Only Owner or Manager can add staff' }, { status: 403 });
  }

  const body = await req.json();
  const username = String(body.username || '').trim().toLowerCase();
  const password = String(body.password || '');
  const fullName = String(body.fullName || '').trim();
  const role = body.role === 'MANAGER' ? 'MANAGER' : 'CASHIER';

  if (!username || password.length < 6 || !fullName) {
    return NextResponse.json({ error: 'Name, username and 6+ char password required' }, { status: 400 });
  }

  await connectDB();
  const exists = await User.findOne({ username });
  if (exists) {
    return NextResponse.json({ error: 'Username already exists' }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const member = await User.create({
    username,
    passwordHash,
    fullName,
    phone: String(body.phone || ''),
    role,
    shopId: auth.session.shopId,
    isActive: true,
  });

  return NextResponse.json(
    {
      member: {
        _id: member._id,
        username: member.username,
        fullName: member.fullName,
        role: member.role,
        phone: member.phone,
        isActive: member.isActive,
      },
    },
    { status: 201 }
  );
}
