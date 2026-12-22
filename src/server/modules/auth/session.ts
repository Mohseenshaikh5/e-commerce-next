import 'server-only';
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { UserRole } from '@prisma/client';
import { serverEnv } from '../../config/env';
import { ForbiddenError, UnauthorizedError } from '../../lib/errors/AppError';

export const CUSTOMER_SESSION_COOKIE_NAME = 'glow_customer_session';
export const ADMIN_SESSION_COOKIE_NAME = 'glow_admin_session';
export type AuthPortal = 'customer' | 'admin';

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  exp: number;
}

function base64UrlEncode(data: string | Buffer): string {
  return Buffer.from(data)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str: string): string {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  return Buffer.from(padded, 'base64').toString('utf8');
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
  };
  const encoded = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = crypto
    .createHmac('sha256', serverEnv.AUTH_SECRET)
    .update(encoded)
    .digest();
  return `${encoded}.${base64UrlEncode(signature)}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;

    const expectedSig = base64UrlEncode(
      crypto
        .createHmac('sha256', serverEnv.AUTH_SECRET)
        .update(encoded)
        .digest()
    );

    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(base64UrlDecode(encoded)) as SessionPayload;
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

export function isAdminRole(role: UserRole): boolean {
  return (
    role === UserRole.OWNER ||
    role === UserRole.MANAGER ||
    role === UserRole.STAFF
  );
}

function setCookieByName(cookieName: string, token: string): void {
  cookies().set(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: serverEnv.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function setCustomerSessionCookie(token: string): void {
  setCookieByName(CUSTOMER_SESSION_COOKIE_NAME, token);
}

export function setAdminSessionCookie(token: string): void {
  setCookieByName(ADMIN_SESSION_COOKIE_NAME, token);
}

export function clearCustomerSessionCookie(): void {
  cookies().delete(CUSTOMER_SESSION_COOKIE_NAME);
}

export function clearAdminSessionCookie(): void {
  cookies().delete(ADMIN_SESSION_COOKIE_NAME);
}

export function getCustomerSessionFromCookies(): SessionPayload | null {
  const token = cookies().get(CUSTOMER_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const decoded = verifySessionToken(token);
  if (!decoded || decoded.role !== UserRole.CUSTOMER) {
    return null;
  }
  return decoded;
}

export function getAdminSessionFromCookies(): SessionPayload | null {
  const token = cookies().get(ADMIN_SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const decoded = verifySessionToken(token);
  if (!decoded || !isAdminRole(decoded.role)) {
    return null;
  }
  return decoded;
}

export function getSessionFromCookies(
  portal: AuthPortal = 'customer'
): SessionPayload | null {
  return portal === 'admin'
    ? getAdminSessionFromCookies()
    : getCustomerSessionFromCookies();
}

/**
 * Customer storefront authentication guard.
 * Reads ONLY the customer session cookie so an Admin session never leaks into customer routes.
 */
export function requireAuthSession(): SessionPayload {
  const session = getCustomerSessionFromCookies();
  if (!session) {
    throw new UnauthorizedError('Customer authentication required. Please sign in.');
  }
  return session;
}

/**
 * Admin portal authentication & role guard.
 * Reads ONLY the admin session cookie and rejects non-admin roles.
 */
export function requireAdminSession(): SessionPayload {
  const session = getAdminSessionFromCookies();
  if (!session) {
    const customerSession = getCustomerSessionFromCookies();
    if (customerSession) {
      throw new ForbiddenError('Admin privileges are required to perform this action.');
    }
    throw new UnauthorizedError('Admin authentication required. Please sign in at /admin/login.');
  }
  if (!isAdminRole(session.role)) {
    throw new ForbiddenError('Admin privileges are required to perform this action.');
  }
  return session;
}

/**
 * Strict OWNER authorization guard for sensitive financial/reconciliation actions.
 */
export function requireOwnerSession(): SessionPayload {
  const session = requireAdminSession();
  if (session.role !== UserRole.OWNER) {
    throw new ForbiddenError('Owner privileges are required to perform this action.');
  }
  return session;
}
