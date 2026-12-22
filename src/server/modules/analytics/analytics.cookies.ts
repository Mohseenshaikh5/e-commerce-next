import 'server-only';
import crypto from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';
import { serverEnv } from '../../config/env';
import { ANALYTICS_SESSION_TTL_MS } from './analytics.helpers';

export const ANALYTICS_VISITOR_COOKIE_NAME = 'glow_vid';
export const ANALYTICS_SESSION_COOKIE_NAME = 'glow_sid';

const VISITOR_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;
const SESSION_MAX_AGE_SECONDS = Math.floor(ANALYTICS_SESSION_TTL_MS / 1000);
const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function signId(id: string): string {
  const sig = crypto
    .createHmac('sha256', serverEnv.AUTH_SECRET)
    .update(`analytics:${id}`)
    .digest('base64url');
  return `${id}.${sig}`;
}

export function verifySignedAnalyticsId(rawCookie?: string): string | null {
  if (!rawCookie) return null;
  const parts = rawCookie.split('.');
  if (parts.length !== 2) return null;
  const [id, providedSig] = parts;
  if (!UUID_V4_REGEX.test(id)) return null;

  const expectedSig = crypto
    .createHmac('sha256', serverEnv.AUTH_SECRET)
    .update(`analytics:${id}`)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }
  return id;
}

export function resolveRequestAnalyticsIds(request: NextRequest): {
  visitorId: string;
  sessionId: string;
  isNewVisitorCookie: boolean;
  isNewSessionCookie: boolean;
} {
  const existingVisitor = verifySignedAnalyticsId(
    request.cookies.get(ANALYTICS_VISITOR_COOKIE_NAME)?.value
  );
  const existingSession = verifySignedAnalyticsId(
    request.cookies.get(ANALYTICS_SESSION_COOKIE_NAME)?.value
  );

  return {
    visitorId: existingVisitor ?? crypto.randomUUID(),
    sessionId: existingSession ?? crypto.randomUUID(),
    isNewVisitorCookie: !existingVisitor,
    isNewSessionCookie: !existingSession,
  };
}

export function attachAnalyticsCookies(
  response: NextResponse,
  visitorId: string,
  sessionId: string
): void {
  const isProd = serverEnv.NODE_ENV === 'production';

  response.cookies.set(ANALYTICS_VISITOR_COOKIE_NAME, signId(visitorId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: VISITOR_MAX_AGE_SECONDS,
  });

  response.cookies.set(ANALYTICS_SESSION_COOKIE_NAME, signId(sessionId), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}
