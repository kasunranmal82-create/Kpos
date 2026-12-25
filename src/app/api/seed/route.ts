import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { hashPassword } from '@/lib/auth';
import { User } from '@/models/User';
import { SystemConfig } from '@/models/SystemConfig';

export async function POST(req: NextRequest) {
  try {
    const requiredSecret = process.env.SEED_SECRET;
    if (requiredSecret) {
      const provided = req.headers.get('x-seed-secret');
      if (provided !== requiredSecret) {
        return NextResponse.json({ error: 'Invalid x-seed-secret header' }, { status: 403 });
      }
    }

    const adminUsername = (process.env.SUPER_ADMIN_USERNAME || '').trim().toLowerCase();
    const adminPassword = process.env.SUPER_ADMIN_PASSWORD || '';

    if (!adminUsername || !adminPassword) {
      return NextResponse.json(
        { error: 'Please set SUPER_ADMIN_USERNAME and SUPER_ADMIN_PASSWORD in your environment variables.' },
        { status: 400 }
      );
    }

    await connectDB();

    // Ensure global SystemConfig exists
    const existingConfig = await SystemConfig.findOne({ key: 'GLOBAL' });
    if (!existingConfig) {
      await SystemConfig.create({ key: 'GLOBAL' });
    }

    // Create or skip Super Admin user
    const existingAdmin = await User.findOne({ username: adminUsername });
    if (existingAdmin) {
      return NextResponse.json({
        ok: true,
        message: 'Super Admin already exists and SystemConfig is ready.',
        username: adminUsername,
      });
    }

    const passwordHash = await hashPassword(adminPassword);
    await User.create({
      username: adminUsername,
      passwordHash,
      fullName: 'K POS Super Admin',
      role: 'SUPER_ADMIN',
      isActive: true,
      shopId: null,
    });

    return NextResponse.json({
      ok: true,
      message: 'K POS Super Admin & SystemConfig initialized successfully!',
      username: adminUsername,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Seed failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
