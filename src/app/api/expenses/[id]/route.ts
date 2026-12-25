import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Expense } from '@/models/Expense';

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;
  const { id } = await ctx.params;
  await connectDB();
  await Expense.findOneAndDelete({ _id: id, shopId: auth.session.shopId });
  return NextResponse.json({ ok: true });
}
