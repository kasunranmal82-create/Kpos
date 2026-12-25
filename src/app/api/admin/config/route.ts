import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireSuperAdmin } from '@/lib/auth';
import { SystemConfig } from '@/models/SystemConfig';

export async function GET() {
  const auth = await requireSuperAdmin();
  if (auth.error) return auth.error;
  await connectDB();
  let config = await SystemConfig.findOne({ key: 'GLOBAL' }).lean();
  if (!config) {
    config = (await SystemConfig.create({ key: 'GLOBAL' })).toObject();
  }
  return NextResponse.json({ config });
}

export async function PUT(req: NextRequest) {
  const auth = await requireSuperAdmin();
  if (auth.error) return auth.error;

  const body = await req.json();
  await connectDB();
  const config = await SystemConfig.findOneAndUpdate(
    { key: 'GLOBAL' },
    {
      $set: {
        bankName: String(body.bankName || '').trim(),
        accountName: String(body.accountName || '').trim(),
        accountNumber: String(body.accountNumber || '').trim(),
        branchName: String(body.branchName || '').trim(),
        whatsappSupport: String(body.whatsappSupport || '').trim(),
        monthlyPrice: Number(body.monthlyPrice ?? 1500),
        yearlyPrice: Number(body.yearlyPrice ?? 15000),
        lifetimePrice: Number(body.lifetimePrice ?? 45000),
        trialDays: Number(body.trialDays ?? 7),
        announcement: String(body.announcement || '').trim(),
      },
    },
    { upsert: true, new: true }
  );

  return NextResponse.json({ config });
}
