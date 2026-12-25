import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireShopSession } from '@/lib/auth';
import { Sale } from '@/models/Sale';
import { Product } from '@/models/Product';
import { Customer } from '@/models/Customer';
import { Expense } from '@/models/Expense';

export async function GET(req: NextRequest) {
  const auth = await requireShopSession();
  if (auth.error) return auth.error;

  const days = Math.min(90, Math.max(1, Number(req.nextUrl.searchParams.get('days') || 7)));
  await connectDB();

  const shopId = auth.session.shopId;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const rangeStart = new Date();
  rangeStart.setDate(rangeStart.getDate() - (days - 1));
  rangeStart.setHours(0, 0, 0, 0);

  const [sales, expenses, products, customers] = await Promise.all([
    Sale.find({ shopId, status: { $ne: 'REFUNDED' }, createdAt: { $gte: rangeStart } }).lean(),
    Expense.find({ shopId, date: { $gte: rangeStart } }).lean(),
    Product.find({ shopId, isActive: true }).lean(),
    Customer.find({ shopId }).lean(),
  ]);

  const todaySalesList = sales.filter((s) => new Date(s.createdAt) >= startOfToday);
  const todayExpensesList = expenses.filter((e) => new Date(e.date) >= startOfToday);

  const todaySales = todaySalesList.reduce((sum, s) => sum + s.grandTotal, 0);
  const todayGrossProfit = todaySalesList.reduce((sum, s) => sum + (s.grossProfit || 0), 0);
  const todayExpenses = todayExpensesList.reduce((sum, e) => sum + e.amount, 0);
  const todayNetProfit = todayGrossProfit - todayExpenses;

  const rangeSales = sales.reduce((sum, s) => sum + s.grandTotal, 0);
  const rangeGrossProfit = sales.reduce((sum, s) => sum + (s.grossProfit || 0), 0);
  const rangeExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  const lowStockProducts = products.filter((p) => p.stock <= p.minStockAlert);
  const pendingCredit = customers.reduce((sum, c) => sum + Math.max(0, c.creditBalance || 0), 0);

  // Payment breakdown
  const byMethod: Record<string, number> = { CASH: 0, CARD: 0, CREDIT: 0, COD: 0, BANK: 0 };
  for (const s of sales) {
    byMethod[s.paymentMethod] = (byMethod[s.paymentMethod] || 0) + s.grandTotal;
  }

  // Daily trend chart
  const dailyMap: Record<string, { date: string; sales: number; profit: number; expenses: number }> = {};
  for (let i = 0; i < days; i++) {
    const d = new Date(rangeStart);
    d.setDate(rangeStart.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    dailyMap[key] = { date: key.slice(5), sales: 0, profit: 0, expenses: 0 };
  }
  for (const s of sales) {
    const key = new Date(s.createdAt).toISOString().slice(0, 10);
    if (dailyMap[key]) {
      dailyMap[key].sales += s.grandTotal;
      dailyMap[key].profit += s.grossProfit || 0;
    }
  }
  for (const e of expenses) {
    const key = new Date(e.date).toISOString().slice(0, 10);
    if (dailyMap[key]) {
      dailyMap[key].expenses += e.amount;
      dailyMap[key].profit -= e.amount;
    }
  }

  // Top selling items
  const itemCounts: Record<string, { name: string; qty: number; revenue: number }> = {};
  for (const s of sales) {
    for (const it of s.items) {
      if (!itemCounts[it.name]) {
        itemCounts[it.name] = { name: it.name, qty: 0, revenue: 0 };
      }
      itemCounts[it.name].qty += it.quantity;
      itemCounts[it.name].revenue += it.total;
    }
  }
  const topSelling = Object.values(itemCounts)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return NextResponse.json({
    today: {
      sales: todaySales,
      grossProfit: todayGrossProfit,
      expenses: todayExpenses,
      netProfit: todayNetProfit,
      orders: todaySalesList.length,
    },
    range: {
      days,
      sales: rangeSales,
      grossProfit: rangeGrossProfit,
      expenses: rangeExpenses,
      netProfit: rangeGrossProfit - rangeExpenses,
      orders: sales.length,
      byMethod,
    },
    inventory: {
      totalProducts: products.length,
      lowStockCount: lowStockProducts.length,
      lowStockItems: lowStockProducts.slice(0, 6),
    },
    pendingCredit,
    trend: Object.values(dailyMap),
    topSelling,
    recentSales: sales.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6),
  });
}
