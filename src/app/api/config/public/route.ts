import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { SystemConfig } from '@/models/SystemConfig';

export async function GET() {
  try {
    await connectDB();
    let config = await SystemConfig.findOne({ key: 'GLOBAL' }).lean();
    if (!config) {
      const created = await SystemConfig.create({ key: 'GLOBAL' });
      config = created.toObject();
    }
    return NextResponse.json({
      bankName: config.bankName,
      accountName: config.accountName,
      accountNumber: config.accountNumber,
      branchName: config.branchName,
      whatsappSupport: config.whatsappSupport,
      monthlyPrice: config.monthlyPrice,
      yearlyPrice: config.yearlyPrice,
      lifetimePrice: config.lifetimePrice,
      trialDays: config.trialDays,
      announcement: config.announcement,
    });
  } catch {
    return NextResponse.json({
      bankName: 'Bank of Ceylon (BOC)',
      accountName: 'M K R DISSANAYAKE',
      accountNumber: '6238159',
      branchName: 'Passara (Branch Code: 503)',
      whatsappSupport: '+94 7X XXX XXXX',
      monthlyPrice: 1500,
      yearlyPrice: 15000,
      lifetimePrice: 45000,
      trialDays: 7,
      announcement: 'Welcome to K POS!',
    });
  }
}
