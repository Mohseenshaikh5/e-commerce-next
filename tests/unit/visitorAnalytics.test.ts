import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { UserRole } from '@prisma/client';

vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  visitors: new Map<
    string,
    { visitorId: string; firstVisitAt: Date; lastVisitAt: Date }
  >(),
  sessions: new Map<
    string,
    {
      sessionId: string;
      visitorId: string;
      startedAt: Date;
      lastActivityAt: Date;
      landingPage: string;
      referrer: string | null;
      source: string;
      medium: string | null;
      campaign: string | null;
      deviceType: string;
      browser: string;
    }
  >(),
  pageViews: [] as Array<{
    id: string;
    visitorId: string;
    sessionId: string;
    path: string;
    pageType: string;
    productId: string | null;
    viewedAt: Date;
  }>,
  audits: [] as Array<Record<string, unknown>>,
  cookieStore: new Map<string, string>(),
  queryRawImpl: vi.fn(),
}));

vi.mock('next/headers', () => ({
  cookies: () => ({
    get: (name: string) => {
      const value = mocks.cookieStore.get(name);
      return value ? { name, value } : undefined;
    },
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock('@/server/config/env', () => ({
  serverEnv: {
    NODE_ENV: 'production',
    AUTH_SECRET: 'analytics-test-auth-secret-32-chars-min',
    COD_MAX_ORDER_RUPEES: 10000,
    COD_ALLOWED_PINCODES: '',
  },
}));

vi.mock('@/server/db/prisma', () => ({
  prisma: {
    analyticsVisitor: {
      findUnique: async ({ where }: { where: { visitorId: string } }) =>
        mocks.visitors.get(where.visitorId) ?? null,
      create: async ({
        data,
      }: {
        data: { visitorId: string; firstVisitAt: Date; lastVisitAt: Date };
      }) => {
        const row = { ...data };
        mocks.visitors.set(row.visitorId, row);
        return row;
      },
      update: async ({
        where,
        data,
      }: {
        where: { visitorId: string };
        data: { lastVisitAt: Date };
      }) => {
        const existing = mocks.visitors.get(where.visitorId)!;
        existing.lastVisitAt = data.lastVisitAt;
        return existing;
      },
      count: async ({
        where,
      }: {
        where?: { firstVisitAt?: { gte: Date; lte: Date } };
      }) => {
        if (!where?.firstVisitAt) return mocks.visitors.size;
        return Array.from(mocks.visitors.values()).filter(
          (v) =>
            v.firstVisitAt >= where.firstVisitAt!.gte &&
            v.firstVisitAt <= where.firstVisitAt!.lte
        ).length;
      },
    },
    analyticsSession: {
      findUnique: async ({ where }: { where: { sessionId: string } }) =>
        mocks.sessions.get(where.sessionId) ?? null,
      create: async ({
        data,
      }: {
        data: {
          sessionId: string;
          visitorId: string;
          startedAt: Date;
          lastActivityAt: Date;
          landingPage: string;
          referrer: string | null;
          source: string;
          medium: string | null;
          campaign: string | null;
          deviceType: string;
          browser: string;
        };
      }) => {
        const row = { ...data };
        mocks.sessions.set(row.sessionId, row);
        return row;
      },
      update: async ({
        where,
        data,
      }: {
        where: { sessionId: string };
        data: { lastActivityAt: Date };
      }) => {
        const existing = mocks.sessions.get(where.sessionId)!;
        existing.lastActivityAt = data.lastActivityAt;
        return existing;
      },
      count: async ({
        where,
      }: {
        where?: { startedAt?: { gte: Date; lte: Date } };
      }) => {
        if (!where?.startedAt) return mocks.sessions.size;
        return Array.from(mocks.sessions.values()).filter(
          (s) =>
            s.startedAt >= where.startedAt!.gte &&
            s.startedAt <= where.startedAt!.lte
        ).length;
      },
    },
    analyticsPageView: {
      findFirst: async ({
        where,
      }: {
        where: { sessionId: string; path: string; viewedAt: { gte: Date } };
      }) =>
        mocks.pageViews.find(
          (pv) =>
            pv.sessionId === where.sessionId &&
            pv.path === where.path &&
            pv.viewedAt >= where.viewedAt.gte
        ) ?? null,
      create: async ({
        data,
      }: {
        data: {
          visitorId: string;
          sessionId: string;
          path: string;
          pageType: string;
          productId: string | null;
          viewedAt: Date;
        };
      }) => {
        const row = { id: `pv_${mocks.pageViews.length + 1}`, ...data };
        mocks.pageViews.push(row);
        return row;
      },
      count: async ({
        where,
      }: {
        where?: { viewedAt?: { gte: Date; lte: Date } };
      }) => {
        if (!where?.viewedAt) return mocks.pageViews.length;
        return mocks.pageViews.filter(
          (pv) =>
            pv.viewedAt >= where.viewedAt!.gte &&
            pv.viewedAt <= where.viewedAt!.lte
        ).length;
      },
    },
    product: {
      findFirst: async ({
        where,
      }: {
        where?: { OR?: Array<{ id?: string; slug?: string }> };
      }) => {
        const slugs = (where?.OR ?? []).map((c) => c.slug).filter(Boolean);
        if (slugs.includes('velvet-matte-lipstick')) {
          return { id: 'prod_velvet_1' };
        }
        return null;
      },
    },
    $queryRaw: mocks.queryRawImpl,
    $transaction: async (cb: (tx: unknown) => Promise<unknown>) =>
      cb({
        analyticsPageView: {
          deleteMany: async () => ({ count: 4 }),
        },
        analyticsSession: {
          deleteMany: async () => ({ count: 2 }),
        },
        auditLog: {
          create: async ({ data }: { data: Record<string, unknown> }) => {
            mocks.audits.push(data);
            return data;
          },
        },
      }),
  },
}));

import {
  classifyBrowser,
  classifyDeviceType,
  classifyTrafficSource,
  formatIstDateKey,
  resolveAnalyticsDateRange,
  sanitizeTrackedPath,
  shouldTrackRequest,
} from '@/server/modules/analytics/analytics.helpers';
import {
  ANALYTICS_SESSION_COOKIE_NAME,
  ANALYTICS_VISITOR_COOKIE_NAME,
  verifySignedAnalyticsId,
} from '@/server/modules/analytics/analytics.cookies';
import { AnalyticsRepository } from '@/server/modules/analytics/analytics.repository';
import { AnalyticsService } from '@/server/modules/analytics/analytics.service';
import {
  ADMIN_SESSION_COOKIE_NAME,
  CUSTOMER_SESSION_COOKIE_NAME,
  signSessionToken,
} from '@/server/modules/auth/session';
import { POST as trackRoutePost } from '@/app/api/v1/analytics/track/route';
import { GET as overviewRouteGet } from '@/app/api/v1/admin/analytics/overview/route';
import { POST as cleanupRoutePost } from '@/app/api/v1/admin/analytics/cleanup/route';
import {
  ClientNavigationDedup,
  shouldSendClientAnalytics,
} from '@/features/analytics/utils/trackerClient';

function makeTrackRequest(
  body: unknown,
  opts: { ip?: string; ua?: string; host?: string; cookie?: string; gpc?: string } = {}
) {
  const headers = new Headers({
    'content-type': 'application/json',
    'x-forwarded-for': opts.ip ?? '203.0.113.55',
    'user-agent':
      opts.ua ??
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36',
    host: opts.host ?? 'glowandco.in',
  });
  if (opts.gpc) headers.set('sec-gpc', opts.gpc);

  const req = new NextRequest('https://glowandco.in/api/v1/analytics/track', {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  if (opts.cookie) {
    for (const part of opts.cookie.split(';')) {
      const [k, v] = part.trim().split('=');
      if (k && v) req.cookies.set(k, decodeURIComponent(v));
    }
  }
  return req;
}

describe('First-Party Website Visitor Analytics', () => {
  let service: AnalyticsService;

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.visitors.clear();
    mocks.sessions.clear();
    mocks.pageViews.length = 0;
    mocks.audits.length = 0;
    mocks.cookieStore.clear();
    mocks.queryRawImpl.mockImplementation(async (strings: TemplateStringsArray) => {
      const sql = Array.isArray(strings) ? strings.join(' ') : String(strings);
      if (sql.includes('GROUP BY')) {
        return [];
      }
      return [{ count: 0 }];
    });
    service = new AnalyticsService(new AnalyticsRepository());
  });

  it('tracks new visitor, returning visitor, session creation, and 30-min session expiry', async () => {
    const t0 = new Date('2026-12-22T06:00:00.000Z');
    const vid = '11111111-1111-4111-8111-111111111111';
    const sid1 = '22222222-2222-4222-8222-222222222222';

    const first = await service.trackPageView(
      { path: '/product/velvet-matte-lipstick?ref=promo', utmSource: 'instagram', utmMedium: 'social', utmCampaign: 'winter_glow' },
      { visitorId: vid, sessionId: sid1, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1', now: t0 }
    );

    expect(first.tracked).toBe(true);
    expect(first.sessionId).toBe(sid1);
    expect(mocks.visitors.size).toBe(1);
    expect(mocks.sessions.size).toBe(1);
    expect(mocks.pageViews).toHaveLength(1);
    expect(mocks.pageViews[0].path).toBe('/product/velvet-matte-lipstick');
    expect(mocks.pageViews[0].productId).toBe('prod_velvet_1');
    expect(mocks.sessions.get(sid1)?.source).toBe('Instagram');
    expect(mocks.sessions.get(sid1)?.deviceType).toBe('Mobile');

    // Same visitor within 5 minutes -> same visitor & same session
    const t1 = new Date('2026-12-22T06:05:00.000Z');
    const second = await service.trackPageView(
      { path: '/shop' },
      { visitorId: vid, sessionId: sid1, now: t1 }
    );
    expect(second.sessionId).toBe(sid1);
    expect(mocks.visitors.size).toBe(1);
    expect(mocks.sessions.size).toBe(1);
    expect(mocks.pageViews).toHaveLength(2);

    // Same visitor returns after >30 mins -> rotates to new session, still 1 unique visitor
    const t2 = new Date('2026-12-22T06:40:00.000Z');
    const third = await service.trackPageView(
      { path: '/' },
      { visitorId: vid, sessionId: sid1, now: t2 }
    );
    expect(third.sessionId).not.toBe(sid1);
    expect(mocks.visitors.size).toBe(1);
    expect(mocks.sessions.size).toBe(2);
    expect(mocks.pageViews).toHaveLength(3);
  });

  it('prevents duplicate page-view events on server and client (Strict Mode protection)', async () => {
    const t0 = new Date('2026-12-22T07:00:00.000Z');
    const vid = '33333333-3333-4333-8333-333333333333';
    const sid = '44444444-4444-4444-8444-444444444444';

    const r1 = await service.trackPageView({ path: '/shop' }, { visitorId: vid, sessionId: sid, now: t0 });
    const r2 = await service.trackPageView(
      { path: '/shop' },
      { visitorId: vid, sessionId: sid, now: new Date(t0.getTime() + 1000) }
    );
    expect(r1.deduplicated).toBe(false);
    expect(r2.deduplicated).toBe(true);
    expect(mocks.pageViews).toHaveLength(1);

    const clientDedup = new ClientNavigationDedup(2500);
    expect(clientDedup.shouldDispatch('/shop||', 1000)).toBe(true);
    expect(clientDedup.shouldDispatch('/shop||', 1200)).toBe(false);
    expect(clientDedup.shouldDispatch('/product/serum||', 1300)).toBe(true);
  });

  it('aggregates daily/weekly/monthly unique visitors, page views, new vs returning with Asia/Kolkata timezone boundaries', async () => {
    // 2026-12-21T18:35:00Z is 2026-12-22 00:05 IST!
    // 2026-12-21T18:25:00Z is 2026-12-21 23:55 IST!
    expect(formatIstDateKey(new Date('2026-12-21T18:35:00.000Z'))).toBe('2026-12-22');
    expect(formatIstDateKey(new Date('2026-12-21T18:25:00.000Z'))).toBe('2026-12-21');

    const now = new Date('2026-12-22T06:00:00.000Z'); // 2026-12-22 11:30 IST
    const todayRange = resolveAnalyticsDateRange({ preset: 'today', now });
    expect(todayRange.startKey).toBe('2026-12-22');
    expect(todayRange.from.toISOString()).toBe('2026-12-21T18:30:00.000Z');
    expect(todayRange.to.toISOString()).toBe('2026-12-22T18:29:59.999Z');
    expect(todayRange.prevFrom.toISOString()).toBe('2026-12-20T18:30:00.000Z');

    const customRange = resolveAnalyticsDateRange({
      preset: 'custom',
      startDate: '2026-12-20',
      endDate: '2026-12-22',
      now,
    });
    expect(customRange.dayKeys).toEqual(['2026-12-20', '2026-12-21', '2026-12-22']);

    const mockRepo = {
      countUniqueVisitorsInRange: vi
        .fn()
        .mockResolvedValueOnce(120) // today
        .mockResolvedValueOnce(100), // yesterday
      countPageViewsInRange: vi
        .fn()
        .mockResolvedValueOnce(340) // today
        .mockResolvedValueOnce(200), // yesterday
      countActiveVisitors: vi.fn().mockResolvedValue(9),
      countSessionsInRange: vi
        .fn()
        .mockResolvedValueOnce(500)
        .mockResolvedValueOnce(400),
      countNewVisitorsInRange: vi
        .fn()
        .mockResolvedValueOnce(80)
        .mockResolvedValueOnce(50),
      countReturningVisitorsInRange: vi
        .fn()
        .mockResolvedValueOnce(40)
        .mockResolvedValueOnce(20),
      getDailyAggregates: vi.fn().mockResolvedValue([
        { dateKey: '2026-12-21', pageViews: 200, uniqueVisitors: 100, newVisitors: 70 },
        { dateKey: '2026-12-22', pageViews: 340, uniqueVisitors: 120, newVisitors: 80 },
      ]),
      getWeeklyAggregates: vi.fn().mockResolvedValue([
        { periodKey: '2026-12-21', pageViews: 540, uniqueVisitors: 180 },
      ]),
      getMonthlyAggregates: vi.fn().mockResolvedValue([
        { periodKey: '2026-12', pageViews: 1200, uniqueVisitors: 410 },
      ]),
    } as unknown as AnalyticsRepository;

    const aggService = new AnalyticsService(mockRepo);
    const overview = await aggService.getOverview({ preset: 'today', page: 1, limit: 10 }, now);

    expect(overview.kpis.todayUniqueVisitors).toEqual({
      value: 120,
      previousValue: 100,
      deltaPercent: 20,
      hasBaseline: true,
    });
    expect(overview.kpis.todayPageViews.deltaPercent).toBe(70);
    expect(overview.live.activeVisitors).toBe(9);
    expect(overview.live.approximate).toBe(true);
    expect(overview.dailySeries).toHaveLength(1);
    expect(overview.dailySeries[0]).toMatchObject({
      dateKey: '2026-12-22',
      uniqueVisitors: 120,
      newVisitors: 80,
      returningVisitors: 40,
    });
    expect(overview.weeklySeries[0]?.uniqueVisitors).toBe(180);
    expect(overview.monthlySeries[0]?.uniqueVisitors).toBe(410);
  });

  it('categorizes devices, browsers, traffic sources, UTMs, bots, admin routes, and privacy opt-outs', () => {
    expect(classifyDeviceType('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)')).toBe('Tablet');
    expect(classifyDeviceType('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile')).toBe('Mobile');
    expect(classifyDeviceType('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0')).toBe('Desktop');
    expect(classifyBrowser('Mozilla/5.0 Edg/131.0')).toBe('Edge');
    expect(classifyBrowser('Mozilla/5.0 Firefox/132.0')).toBe('Firefox');
    expect(classifyBrowser('Mozilla/5.0 Version/17.0 Safari/605.1.15')).toBe('Safari');

    expect(classifyTrafficSource({ referrer: 'https://www.google.com/search?q=glow' }).source).toBe('Organic Search');
    expect(classifyTrafficSource({ referrer: 'https://l.instagram.com/' }).source).toBe('Social');
    expect(classifyTrafficSource({ referrer: 'https://beautyblog.in/post' }).source).toBe('Referral');
    expect(classifyTrafficSource({ referrer: 'https://glowandco.in/shop', siteHost: 'glowandco.in' }).source).toBe('Direct');
    expect(
      classifyTrafficSource({
        utmSource: 'whatsapp',
        utmMedium: 'broadcast',
        utmCampaign: 'festive_20',
      })
    ).toMatchObject({ source: 'WhatsApp', medium: 'broadcast', campaign: 'festive_20' });

    expect(shouldTrackRequest({ path: '/admin/orders' })).toEqual({ allowed: false, reason: 'excluded_route' });
    expect(shouldTrackRequest({ path: '/api/v1/orders' })).toEqual({ allowed: false, reason: 'excluded_route' });
    expect(shouldTrackRequest({ path: '/shop', userAgent: 'Googlebot/2.1 (+http://www.google.com/bot.html)' })).toEqual({
      allowed: false,
      reason: 'bot_user_agent',
    });
    expect(shouldTrackRequest({ path: '/shop', globalPrivacyControl: '1' })).toEqual({
      allowed: false,
      reason: 'privacy_opt_out',
    });

    expect(shouldSendClientAnalytics({ pathname: '/shop', isProduction: false })).toBe(false);
    expect(shouldSendClientAnalytics({ pathname: '/shop', isProduction: true })).toBe(true);
    expect(shouldSendClientAnalytics({ pathname: '/admin', isProduction: true })).toBe(false);
    expect(sanitizeTrackedPath('https://glowandco.in/checkout?email=secret@a.com#top')).toBe('/checkout');
  });

  it('enforces track route payload validation, signed first-party cookies, and rate limiting', async () => {
    const invalidRes = await trackRoutePost(
      makeTrackRequest({ path: '' }, { ip: '198.51.100.1' })
    );
    expect(invalidRes.status).toBe(400);

    const okRes = await trackRoutePost(
      makeTrackRequest(
        {
          path: '/product/velvet-matte-lipstick?token=secret123',
          visitorId: 'attacker-forged-id',
          timestamp: '1999-01-01T00:00:00Z',
        },
        { ip: '198.51.100.2' }
      )
    );
    expect(okRes.status).toBe(200);
    const vidCookie = okRes.cookies.get(ANALYTICS_VISITOR_COOKIE_NAME)?.value;
    const sidCookie = okRes.cookies.get(ANALYTICS_SESSION_COOKIE_NAME)?.value;
    expect(vidCookie).toBeTruthy();
    expect(sidCookie).toBeTruthy();
    // Forged client visitorId must be ignored in favor of server-issued signed UUID
    const verifiedVid = verifySignedAnalyticsId(vidCookie);
    expect(verifiedVid).toBeTruthy();
    expect(verifiedVid).not.toBe('attacker-forged-id');
    expect(mocks.pageViews[0]?.path).toBe('/product/velvet-matte-lipstick');

    // Rate limiting check (60/min)
    for (let i = 0; i < 60; i++) {
      const r = await trackRoutePost(makeTrackRequest({ path: '/shop' }, { ip: '198.51.100.77' }));
      expect(r.status).toBe(200);
    }
    const limited = await trackRoutePost(makeTrackRequest({ path: '/shop' }, { ip: '198.51.100.77' }));
    expect(limited.status).toBe(429);
  });

  it('enforces admin/OWNER authorization and handles analytics API failures cleanly', async () => {
    const unauthReq = new NextRequest('https://glowandco.in/api/v1/admin/analytics/overview?preset=7d');
    const unauthRes = await overviewRouteGet(unauthReq);
    expect(unauthRes.status).toBe(401);

    const customerToken = signSessionToken({
      userId: 'cust_1',
      email: 'cust@example.com',
      role: UserRole.CUSTOMER,
    });
    mocks.cookieStore.set(CUSTOMER_SESSION_COOKIE_NAME, customerToken);
    const custRes = await overviewRouteGet(unauthReq);
    expect(custRes.status).toBe(403);

    const staffToken = signSessionToken({
      userId: 'staff_1',
      email: 'staff@example.com',
      role: UserRole.STAFF,
    });
    mocks.cookieStore.set(ADMIN_SESSION_COOKIE_NAME, staffToken);

    const staffOverviewRes = await overviewRouteGet(unauthReq);
    expect(staffOverviewRes.status).toBe(200);

    // Cleanup requires strict OWNER role
    const cleanupReq = new NextRequest('https://glowandco.in/api/v1/admin/analytics/cleanup', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.90' },
      body: JSON.stringify({ retentionDays: 90 }),
    });
    const staffCleanupRes = await cleanupRoutePost(cleanupReq);
    expect(staffCleanupRes.status).toBe(403);

    const ownerToken = signSessionToken({
      userId: 'owner_1',
      email: 'owner@glowandco.com',
      role: UserRole.OWNER,
    });
    mocks.cookieStore.set(ADMIN_SESSION_COOKIE_NAME, ownerToken);
    const ownerCleanupRes = await cleanupRoutePost(
      new NextRequest('https://glowandco.in/api/v1/admin/analytics/cleanup', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.91' },
        body: JSON.stringify({ retentionDays: 90 }),
      })
    );
    expect(ownerCleanupRes.status).toBe(200);
    const cleanupJson = await ownerCleanupRes.json();
    expect(cleanupJson.data.deletedPageViews).toBe(4);
    expect(cleanupJson.data.deletedSessions).toBe(2);

    // DB failure in overview returns clean 500 JSON without leaking stack traces in production
    vi.stubEnv('NODE_ENV', 'production');
    mocks.queryRawImpl.mockRejectedValueOnce(new Error('Simulated DB error'));
    const failedOverview = await overviewRouteGet(unauthReq);
    vi.unstubAllEnvs();
    expect(failedOverview.status).toBe(500);
    const failedJson = await failedOverview.json();
    expect(failedJson.success).toBe(false);
    expect(failedJson.error.code).toBe('INTERNAL_SERVER_ERROR');
    expect(failedJson.error.message).toBe('Internal server error');
  });
});
