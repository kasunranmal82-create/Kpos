import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const AUTH_COOKIE = 'kpos_session';

export type UserRole = 'SUPER_ADMIN' | 'OWNER' | 'MANAGER' | 'CASHIER';

export interface SessionPayload {
  userId: string;
  username: string;
  fullName: string;
  role: UserRole;
  shopId?: string;
  shopName?: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || 'dev-only-kpos-secret-change-in-production-min32chars';
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getSecretKey());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    return {
      userId: String(payload.userId),
      username: String(payload.username),
      fullName: String(payload.fullName),
      role: payload.role as UserRole,
      shopId: payload.shopId ? String(payload.shopId) : undefined,
      shopName: payload.shopName ? String(payload.shopName) : undefined,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(AUTH_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

export async function requireSession(): Promise<
  { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }
  return { session };
}

export async function requireShopSession(): Promise<
  { session: SessionPayload & { shopId: string }; error?: never } | { session?: never; error: NextResponse }
> {
  const result = await requireSession();
  if (result.error) return result;
  if (!result.session.shopId) {
    return { error: NextResponse.json({ error: 'Shop context required' }, { status: 403 }) };
  }
  return { session: result.session as SessionPayload & { shopId: string } };
}

export async function requireSuperAdmin(): Promise<
  { session: SessionPayload; error?: never } | { session?: never; error: NextResponse }
> {
  const result = await requireSession();
  if (result.error) return result;
  if (result.session.role !== 'SUPER_ADMIN') {
    return { error: NextResponse.json({ error: 'Forbidden: Super Admin only' }, { status: 403 }) };
  }
  return result;
}
