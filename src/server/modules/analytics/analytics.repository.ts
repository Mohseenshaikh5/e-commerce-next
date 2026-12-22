import 'server-only';
import crypto from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../../db/prisma';
import {
  ANALYTICS_ACTIVITY_THROTTLE_MS,
  ANALYTICS_DEDUP_WINDOW_MS,
  ANALYTICS_SESSION_TTL_MS,
} from './analytics.helpers';

export interface PersistTrackingEventParams {
  visitorId: string;
  sessionId: string;
  path: string;
  pageType: string;
  productSlug?: string | null;
  productId?: string | null;
  referrer?: string | null;
  source: string;
  medium?: string | null;
  campaign?: string | null;
  deviceType: string;
  browser: string;
  heartbeat?: boolean;
  now?: Date;
}

export interface PersistTrackingEventResult {
  visitorId: string;
  sessionId: string;
  isNewVisitor: boolean;
  isNewSession: boolean;
  pageViewRecorded: boolean;
  deduplicated: boolean;
}

export interface DailyAggregateRow {
  dateKey: string;
  pageViews: number;
  uniqueVisitors: number;
  newVisitors: number;
}

export interface PeriodAggregateRow {
  periodKey: string;
  pageViews: number;
  uniqueVisitors: number;
}

export interface SourceAggregateRow {
  source: string;
  medium: string | null;
  campaign: string | null;
  sessions: number;
  uniqueVisitors: number;
}

export interface DeviceAggregateRow {
  deviceType: string;
  sessions: number;
  uniqueVisitors: number;
}

export interface BrowserAggregateRow {
  browser: string;
  sessions: number;
}

export interface TopPageAggregateRow {
  path: string;
  pageType: string;
  views: number;
  uniqueVisitors: number;
}

export interface TopProductAggregateRow {
  productId: string;
  name: string;
  slug: string;
  views: number;
  uniqueVisitors: number;
}

export class AnalyticsRepository {
  async resolveProductId(params: {
    productId?: string | null;
    productSlug?: string | null;
  }): Promise<string | null> {
    if (!params.productId && !params.productSlug) return null;
    const product = await prisma.product.findFirst({
      where: {
        deletedAt: null,
        OR: [
          ...(params.productId ? [{ id: params.productId }] : []),
          ...(params.productSlug ? [{ slug: params.productSlug }] : []),
        ],
      },
      select: { id: true },
    });
    return product?.id ?? null;
  }

  async persistTrackingEvent(
    params: PersistTrackingEventParams
  ): Promise<PersistTrackingEventResult> {
    const now = params.now ?? new Date();
    let isNewVisitor = false;
    let isNewSession = false;

    // 1. Resolve or create visitor (throttled lastVisitAt writes)
    const existingVisitor = await prisma.analyticsVisitor.findUnique({
      where: { visitorId: params.visitorId },
      select: { visitorId: true, lastVisitAt: true },
    });

    if (!existingVisitor) {
      try {
        await prisma.analyticsVisitor.create({
          data: {
            visitorId: params.visitorId,
            firstVisitAt: now,
            lastVisitAt: now,
          },
        });
        isNewVisitor = true;
      } catch (err) {
        if (
          !(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
        ) {
          throw err;
        }
      }
    } else if (
      now.getTime() - existingVisitor.lastVisitAt.getTime() >=
      ANALYTICS_ACTIVITY_THROTTLE_MS
    ) {
      await prisma.analyticsVisitor.update({
        where: { visitorId: params.visitorId },
        data: { lastVisitAt: now },
      });
    }

    // 2. Resolve or rotate expired session (30-min inactivity expiry)
    let activeSessionId = params.sessionId;
    const existingSession = await prisma.analyticsSession.findUnique({
      where: { sessionId: activeSessionId },
      select: { sessionId: true, visitorId: true, lastActivityAt: true },
    });

    const isSessionExpiredOrInvalid =
      !existingSession ||
      existingSession.visitorId !== params.visitorId ||
      now.getTime() - existingSession.lastActivityAt.getTime() >
        ANALYTICS_SESSION_TTL_MS;

    if (isSessionExpiredOrInvalid) {
      if (existingSession) {
        activeSessionId = crypto.randomUUID();
      }
      try {
        await prisma.analyticsSession.create({
          data: {
            sessionId: activeSessionId,
            visitorId: params.visitorId,
            startedAt: now,
            lastActivityAt: now,
            landingPage: params.path,
            referrer: params.referrer ?? null,
            source: params.source,
            medium: params.medium ?? null,
            campaign: params.campaign ?? null,
            deviceType: params.deviceType,
            browser: params.browser,
          },
        });
        isNewSession = true;
      } catch (err) {
        if (
          !(err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002')
        ) {
          throw err;
        }
      }
    } else if (
      now.getTime() - existingSession.lastActivityAt.getTime() >=
      ANALYTICS_ACTIVITY_THROTTLE_MS
    ) {
      await prisma.analyticsSession.update({
        where: { sessionId: activeSessionId },
        data: { lastActivityAt: now },
      });
    }

    if (params.heartbeat) {
      return {
        visitorId: params.visitorId,
        sessionId: activeSessionId,
        isNewVisitor,
        isNewSession,
        pageViewRecorded: false,
        deduplicated: false,
      };
    }

    // 3. Deduplicate rapid duplicate page views (Strict Mode / rerender protection)
    const dedupCutoff = new Date(now.getTime() - ANALYTICS_DEDUP_WINDOW_MS);
    const recentDuplicate = await prisma.analyticsPageView.findFirst({
      where: {
        sessionId: activeSessionId,
        path: params.path,
        viewedAt: { gte: dedupCutoff },
      },
      select: { id: true },
    });

    if (recentDuplicate) {
      return {
        visitorId: params.visitorId,
        sessionId: activeSessionId,
        isNewVisitor,
        isNewSession,
        pageViewRecorded: false,
        deduplicated: true,
      };
    }

    const resolvedProductId =
      params.pageType === 'product'
        ? await this.resolveProductId({
            productId: params.productId,
            productSlug: params.productSlug,
          })
        : null;

    await prisma.analyticsPageView.create({
      data: {
        visitorId: params.visitorId,
        sessionId: activeSessionId,
        path: params.path,
        pageType: params.pageType,
        productId: resolvedProductId,
        viewedAt: now,
      },
    });

    return {
      visitorId: params.visitorId,
      sessionId: activeSessionId,
      isNewVisitor,
      isNewSession,
      pageViewRecorded: true,
      deduplicated: false,
    };
  }

  async countActiveVisitors(since: Date): Promise<number> {
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(DISTINCT "visitorId")::int AS count
      FROM "analytics_sessions"
      WHERE "lastActivityAt" >= ${since}
    `;
    return rows[0]?.count ?? 0;
  }

  async countUniqueVisitorsInRange(from: Date, to: Date): Promise<number> {
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(DISTINCT "visitorId")::int AS count
      FROM "analytics_page_views"
      WHERE "viewedAt" >= ${from} AND "viewedAt" <= ${to}
    `;
    return rows[0]?.count ?? 0;
  }

  async countPageViewsInRange(from: Date, to: Date): Promise<number> {
    return prisma.analyticsPageView.count({
      where: {
        viewedAt: { gte: from, lte: to },
      },
    });
  }

  async countSessionsInRange(from: Date, to: Date): Promise<number> {
    return prisma.analyticsSession.count({
      where: {
        startedAt: { gte: from, lte: to },
      },
    });
  }

  async countNewVisitorsInRange(from: Date, to: Date): Promise<number> {
    return prisma.analyticsVisitor.count({
      where: {
        firstVisitAt: { gte: from, lte: to },
      },
    });
  }

  async countReturningVisitorsInRange(from: Date, to: Date): Promise<number> {
    const rows = await prisma.$queryRaw<Array<{ count: number }>>`
      SELECT COUNT(DISTINCT pv."visitorId")::int AS count
      FROM "analytics_page_views" pv
      INNER JOIN "analytics_visitors" v ON v."visitorId" = pv."visitorId"
      WHERE pv."viewedAt" >= ${from}
        AND pv."viewedAt" <= ${to}
        AND v."firstVisitAt" < ${from}
    `;
    return rows[0]?.count ?? 0;
  }

  async getDailyAggregates(from: Date, to: Date): Promise<DailyAggregateRow[]> {
    return prisma.$queryRaw<DailyAggregateRow[]>`
      SELECT
        TO_CHAR((pv."viewedAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') AS "dateKey",
        COUNT(*)::int AS "pageViews",
        COUNT(DISTINCT pv."visitorId")::int AS "uniqueVisitors",
        COUNT(
          DISTINCT CASE
            WHEN TO_CHAR((v."firstVisitAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD')
               = TO_CHAR((pv."viewedAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD')
            THEN pv."visitorId"
          END
        )::int AS "newVisitors"
      FROM "analytics_page_views" pv
      INNER JOIN "analytics_visitors" v ON v."visitorId" = pv."visitorId"
      WHERE pv."viewedAt" >= ${from} AND pv."viewedAt" <= ${to}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
  }

  async getWeeklyAggregates(from: Date, to: Date): Promise<PeriodAggregateRow[]> {
    return prisma.$queryRaw<PeriodAggregateRow[]>`
      SELECT
        TO_CHAR(
          DATE_TRUNC('week', (pv."viewedAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'),
          'YYYY-MM-DD'
        ) AS "periodKey",
        COUNT(*)::int AS "pageViews",
        COUNT(DISTINCT pv."visitorId")::int AS "uniqueVisitors"
      FROM "analytics_page_views" pv
      WHERE pv."viewedAt" >= ${from} AND pv."viewedAt" <= ${to}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
  }

  async getMonthlyAggregates(from: Date, to: Date): Promise<PeriodAggregateRow[]> {
    return prisma.$queryRaw<PeriodAggregateRow[]>`
      SELECT
        TO_CHAR(
          (pv."viewedAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata',
          'YYYY-MM'
        ) AS "periodKey",
        COUNT(*)::int AS "pageViews",
        COUNT(DISTINCT pv."visitorId")::int AS "uniqueVisitors"
      FROM "analytics_page_views" pv
      WHERE pv."viewedAt" >= ${from} AND pv."viewedAt" <= ${to}
      GROUP BY 1
      ORDER BY 1 ASC
    `;
  }

  async getSourceAggregates(from: Date, to: Date): Promise<SourceAggregateRow[]> {
    return prisma.$queryRaw<SourceAggregateRow[]>`
      SELECT
        "source",
        "medium",
        "campaign",
        COUNT(*)::int AS "sessions",
        COUNT(DISTINCT "visitorId")::int AS "uniqueVisitors"
      FROM "analytics_sessions"
      WHERE "startedAt" >= ${from} AND "startedAt" <= ${to}
      GROUP BY "source", "medium", "campaign"
      ORDER BY "sessions" DESC
      LIMIT 25
    `;
  }

  async getDeviceAggregates(from: Date, to: Date): Promise<{
    devices: DeviceAggregateRow[];
    browsers: BrowserAggregateRow[];
  }> {
    const [devices, browsers] = await Promise.all([
      prisma.$queryRaw<DeviceAggregateRow[]>`
        SELECT
          "deviceType",
          COUNT(*)::int AS "sessions",
          COUNT(DISTINCT "visitorId")::int AS "uniqueVisitors"
        FROM "analytics_sessions"
        WHERE "startedAt" >= ${from} AND "startedAt" <= ${to}
        GROUP BY "deviceType"
        ORDER BY "sessions" DESC
      `,
      prisma.$queryRaw<BrowserAggregateRow[]>`
        SELECT
          "browser",
          COUNT(*)::int AS "sessions"
        FROM "analytics_sessions"
        WHERE "startedAt" >= ${from} AND "startedAt" <= ${to}
        GROUP BY "browser"
        ORDER BY "sessions" DESC
      `,
    ]);
    return { devices, browsers };
  }

  async getTopPages(
    from: Date,
    to: Date,
    limit = 15
  ): Promise<TopPageAggregateRow[]> {
    return prisma.$queryRaw<TopPageAggregateRow[]>`
      SELECT
        "path",
        MAX("pageType") AS "pageType",
        COUNT(*)::int AS "views",
        COUNT(DISTINCT "visitorId")::int AS "uniqueVisitors"
      FROM "analytics_page_views"
      WHERE "viewedAt" >= ${from} AND "viewedAt" <= ${to}
      GROUP BY "path"
      ORDER BY "views" DESC
      LIMIT ${limit}
    `;
  }

  async getTopProducts(
    from: Date,
    to: Date,
    limit = 10
  ): Promise<TopProductAggregateRow[]> {
    return prisma.$queryRaw<TopProductAggregateRow[]>`
      SELECT
        p."id" AS "productId",
        p."name" AS "name",
        p."slug" AS "slug",
        COUNT(*)::int AS "views",
        COUNT(DISTINCT pv."visitorId")::int AS "uniqueVisitors"
      FROM "analytics_page_views" pv
      INNER JOIN "products" p ON p."id" = pv."productId"
      WHERE pv."viewedAt" >= ${from}
        AND pv."viewedAt" <= ${to}
        AND pv."productId" IS NOT NULL
        AND p."deletedAt" IS NULL
      GROUP BY p."id", p."name", p."slug"
      ORDER BY "views" DESC
      LIMIT ${limit}
    `;
  }

  async listVisitorsPaginated(params: {
    from: Date;
    to: Date;
    page: number;
    limit: number;
  }) {
    const skip = (params.page - 1) * params.limit;
    const where: Prisma.AnalyticsVisitorWhereInput = {
      lastVisitAt: { gte: params.from, lte: params.to },
    };

    const [total, visitors] = await Promise.all([
      prisma.analyticsVisitor.count({ where }),
      prisma.analyticsVisitor.findMany({
        where,
        orderBy: { lastVisitAt: 'desc' },
        skip,
        take: params.limit,
        include: {
          sessions: {
            orderBy: { startedAt: 'desc' },
            take: 1,
            select: { deviceType: true, source: true },
          },
          _count: {
            select: { sessions: true, pageViews: true },
          },
        },
      }),
    ]);

    return { total, visitors };
  }

  async listPageViewsPaginated(params: {
    from: Date;
    to: Date;
    page: number;
    limit: number;
  }) {
    const skip = (params.page - 1) * params.limit;
    const where: Prisma.AnalyticsPageViewWhereInput = {
      viewedAt: { gte: params.from, lte: params.to },
    };

    const [total, rows] = await Promise.all([
      prisma.analyticsPageView.count({ where }),
      prisma.analyticsPageView.findMany({
        where,
        orderBy: { viewedAt: 'desc' },
        skip,
        take: params.limit,
        include: {
          product: {
            select: { name: true, slug: true },
          },
        },
      }),
    ]);

    return { total, rows };
  }

  async deleteExpiredAnalyticsData(cutoff: Date, actorUserId: string) {
    return prisma.$transaction(async (tx) => {
      const deletedPageViews = await tx.analyticsPageView.deleteMany({
        where: { viewedAt: { lt: cutoff } },
      });
      const deletedSessions = await tx.analyticsSession.deleteMany({
        where: { lastActivityAt: { lt: cutoff } },
      });
      await tx.auditLog.create({
        data: {
          userId: actorUserId,
          action: 'ANALYTICS_RETENTION_CLEANUP',
          entityType: 'AnalyticsPageView',
          entityId: cutoff.toISOString(),
          payload: {
            cutoffDate: cutoff.toISOString(),
            deletedPageViews: deletedPageViews.count,
            deletedSessions: deletedSessions.count,
          },
        },
      });
      return {
        deletedPageViews: deletedPageViews.count,
        deletedSessions: deletedSessions.count,
      };
    });
  }
}

export const analyticsRepository = new AnalyticsRepository();
