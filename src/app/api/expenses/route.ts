import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Expense } from '@/models/Expense';

export async function GET() {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  await connectDB();
  const expenses = await Expense.find({ shopId: auth.session.shopId }).sort({ date: -1 }).limit(150).lean();
  return NextResponse.json({ expenses });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  const body = await req.json();
  await connectDB();
  const expense = await Expense.create({
    shopId: auth.session.shopId,
    title: String(body.title || '').trim(),
    category: String(body.category || 'General').trim(),
    amount: Number(body.amount || 0),
    date: body.date ? new Date(body.date) : new Date(),
    note: String(body.note || '').trim(),
    createdBy: auth.session.fullName,
  });
  return NextResponse.json({ expense }, { status: 201 });
}
