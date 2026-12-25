import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireSuperAdmin } from '@/lib/auth';
import { Payment } from '@/models/Payment';
import { Shop } from '@/models/Shop';

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireSuperAdmin();
  if (auth.error) return auth.error;

  const { id } = await ctx.params;
  const body = await req.json();
  const action = String(body.action || '').toUpperCase(); // APPROVE or REJECT

  await connectDB();
  const payment = await Payment.findById(id);
  if (!payment) return NextResponse.json({ error: 'Payment not found' }, { status: 404 });

  if (action === 'APPROVE') {
    const shop = await Shop.findById(payment.shopId);
    const start =
      shop?.subscriptionExpiry && new Date(shop.subscriptionExpiry) > new Date()
        ? new Date(shop.subscriptionExpiry)
        : new Date();
    let end: Date | undefined = new Date(start);

    if (payment.plan === 'MONTHLY') {
      end.setDate(end.getDate() + 30);
    } else if (payment.plan === 'YEARLY') {
      end.setDate(end.getDate() + 365);
    } else if (payment.plan === 'LIFETIME') {
      end = undefined;
    } else {
      end.setDate(end.getDate() + 7);
    }

    payment.status = 'APPROVED';
    payment.reviewedBy = auth.session.username;
    payment.reviewedAt = new Date();
    payment.periodStart = start;
    payment.periodEnd = end;
    await payment.save();

    if (shop) {
      shop.status = 'ACTIVE';
      shop.plan = payment.plan;
      shop.subscriptionExpiry = payment.plan === 'LIFETIME' ? null : end || null;
      await shop.save();
    }

    return NextResponse.json({ payment, shop });
  }

  if (action === 'REJECT') {
    payment.status = 'REJECTED';
    payment.reviewedBy = auth.session.username;
    payment.reviewedAt = new Date();
    await payment.save();
    return NextResponse.json({ payment });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
