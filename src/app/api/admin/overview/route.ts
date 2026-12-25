import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireSuperAdmin } from '@/lib/auth';
import { Shop } from '@/models/Shop';
import { Payment } from '@/models/Payment';
import { Sale } from '@/models/Sale';
import { User } from '@/models/User';

export async function GET() {
  const auth = await requireSuperAdmin();
  if (auth.error) return auth.error;

  await connectDB();
  const [shops, payments, totalOrders, totalUsers] = await Promise.all([
    Shop.find().sort({ createdAt: -1 }).lean(),
    Payment.find().sort({ createdAt: -1 }).lean(),
    Sale.countDocuments(),
    User.countDocuments({ role: { $ne: 'SUPER_ADMIN' } }),
  ]);

  const activeShops = shops.filter((s) => s.status === 'ACTIVE').length;
  const pendingShops = shops.filter((s) => s.status === 'PENDING').length;
  const suspendedShops = shops.filter((s) => s.status === 'SUSPENDED').length;
  const expiredShops = shops.filter((s) => s.status === 'EXPIRED').length;

  const approvedPayments = payments.filter((p) => p.status === 'APPROVED');
  const pendingPayments = payments.filter((p) => p.status === 'PENDING');
  const totalRevenue = approvedPayments.reduce((sum, p) => sum + p.amount, 0);

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthlyRevenue = approvedPayments
    .filter((p) => new Date(p.reviewedAt || p.createdAt) >= monthStart)
    .reduce((sum, p) => sum + p.amount, 0);

  // Last 6 months revenue chart
  const monthBuckets: Record<string, { month: string; revenue: number; count: number }> = {};
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toISOString().slice(0, 7);
    const label = d.toLocaleString('en-US', { month: 'short' });
    monthBuckets[key] = { month: label, revenue: 0, count: 0 };
  }
  for (const p of approvedPayments) {
    const key = new Date(p.reviewedAt || p.createdAt).toISOString().slice(0, 7);
    if (monthBuckets[key]) {
      monthBuckets[key].revenue += p.amount;
      monthBuckets[key].count += 1;
    }
  }

  return NextResponse.json({
    metrics: {
      totalShops: shops.length,
      activeShops,
      pendingShops,
      suspendedShops,
      expiredShops,
      totalRevenue,
      monthlyRevenue,
      pendingPaymentsCount: pendingPayments.length,
      approvedPaymentsCount: approvedPayments.length,
      totalOrders,
      totalUsers,
    },
    revenueChart: Object.values(monthBuckets),
    shops,
    payments,
  });
}
