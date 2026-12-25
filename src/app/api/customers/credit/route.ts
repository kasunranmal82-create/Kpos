import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Customer } from '@/models/Customer';
import { CreditLedger } from '@/models/CreditLedger';

export async function GET(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const customerId = req.nextUrl.searchParams.get('customerId');
  await connectDB();

  const filter: Record<string, unknown> = { shopId: auth.session.shopId };
  if (customerId) filter.customerId = customerId;

  const entries = await CreditLedger.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const body = await req.json();
  const customerId = String(body.customerId || '');
  const amount = Number(body.amount || 0);
  const type = body.type === 'CHARGE' ? 'CHARGE' : 'REPAYMENT';

  if (!customerId || amount <= 0) {
    return NextResponse.json({ error: 'Valid customer and amount required' }, { status: 400 });
  }

  await connectDB();
  const delta = type === 'CHARGE' ? amount : -amount;
  const customer = await Customer.findOneAndUpdate(
    { _id: customerId, shopId: auth.session.shopId },
    { $inc: { creditBalance: delta } },
    { new: true }
  );

  if (!customer) return NextResponse.json({ error: 'Customer not found' }, { status: 404 });

  const entry = await CreditLedger.create({
    shopId: auth.session.shopId,
    customerId: customer._id,
    type,
    amount,
    balanceAfter: customer.creditBalance,
    reference: String(body.reference || ''),
    note: String(body.note || (type === 'REPAYMENT' ? 'Credit payment received' : 'Manual credit charge')),
    createdBy: auth.session.fullName,
  });

  return NextResponse.json({ customer, entry }, { status: 201 });
}
