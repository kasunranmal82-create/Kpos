import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireSuperAdmin } from '@/lib/auth';
import { Shop } from '@/models/Shop';
import { User } from '@/models/User';
import { Product } from '@/models/Product';
import { Sale } from '@/models/Sale';
import { Customer } from '@/models/Customer';
import { Expense } from '@/models/Expense';
import { Payment } from '@/models/Payment';

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireSuperAdmin();
  if (auth.error) return auth.error;

  const { id } = await ctx.params;
  const body = await req.json();
  await connectDB();

  const shop = await Shop.findById(id);
  if (!shop) return NextResponse.json({ error: 'Shop not found' }, { status: 404 });

  if (body.status) shop.status = body.status;
  if (body.plan) shop.plan = body.plan;

  if (typeof body.extendDays === 'number' && body.extendDays > 0) {
    const base =
      shop.subscriptionExpiry && new Date(shop.subscriptionExpiry) > new Date()
        ? new Date(shop.subscriptionExpiry)
        : new Date();
    base.setDate(base.getDate() + body.extendDays);
    shop.subscriptionExpiry = base;
    if (shop.status === 'PENDING' || shop.status === 'EXPIRED') {
      shop.status = 'ACTIVE';
    }
  }

  if (body.plan === 'LIFETIME') {
    shop.subscriptionExpiry = null;
    shop.status = 'ACTIVE';
  }

  await shop.save();
  return NextResponse.json({ shop });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireSuperAdmin();
  if (auth.error) return auth.error;

  const { id } = await ctx.params;
  await connectDB();

  await Promise.all([
    Shop.findByIdAndDelete(id),
    User.deleteMany({ shopId: id }),
    Product.deleteMany({ shopId: id }),
    Sale.deleteMany({ shopId: id }),
    Customer.deleteMany({ shopId: id }),
    Expense.deleteMany({ shopId: id }),
    Payment.deleteMany({ shopId: id }),
  ]);

  return NextResponse.json({ ok: true });
}
