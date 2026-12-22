import 'server-only';
import {
  ANALYTICS_ACTIVE_WINDOW_MINUTES,
  ANALYTICS_TIMEZONE,
  buildKpiComparison,
  classifyBrowser,
  classifyDeviceType,
  classifyPageType,
  classifyTrafficSource,
  extractProductSlugFromPath,
  formatIstDateKey,
  formatIstShortLabel,
  istDayEnd,
  istDayStart,
  maskVisitorId,
  resolveAnalyticsDateRange,
  sanitizeTrackedPath,
  shiftIstDateKey,
  shouldTrackRequest,
} from './analytics.helpers';
import {
  analyticsRepository,
  AnalyticsRepository,
} from './analytics.repository';
import type { AnalyticsFilterQuery, TrackPageViewInput } from './analytics.schema';
import type {
  AnalyticsCleanupResultDto,
  AnalyticsDeviceBreakdownDto,
  AnalyticsOverviewDto,
  AnalyticsPageViewItemDto,
  AnalyticsPaginatedResult,
  AnalyticsSourceBreakdownItem,
  AnalyticsTopPageItem,
  AnalyticsTopProductItem,
  AnalyticsVisitorSummaryDto,
} from './analytics.types';

export interface TrackAnalyticsContext {
  visitorId: string;
  sessionId: string;
  userAgent?: string | null;
  siteHost?: string | null;
  globalPrivacyControl?: string | null;
  optOutHeader?: string | null;
  now?: Date;
}

export class AnalyticsService {
  constructor(
    private readonly repository: AnalyticsRepository = analyticsRepository
  ) {}

  async trackPageView(
    input: TrackPageViewInput,
    ctx: TrackAnalyticsContext
  ): Promise<{
    tracked: boolean;
    reason?: string;
    visitorId: string;
    sessionId: string;
    deduplicated?: boolean;
  }> {
    const cleanPath = sanitizeTrackedPath(input.path);
    const eligibility = shouldTrackRequest({
      path: cleanPath,
      userAgent: ctx.userAgent,
      globalPrivacyControl: ctx.globalPrivacyControl,
      optOutHeader: ctx.optOutHeader,
    });

    if (!eligibility.allowed) {
      return {
        tracked: false,
        reason: eligibility.reason,
        visitorId: ctx.visitorId,
        sessionId: ctx.sessionId,
      };
    }

    const pageType = classifyPageType(cleanPath);
    const inferredSlug =
      input.productSlug ||
      (pageType === 'product' ? extractProductSlugFromPath(cleanPath) : null);
    const deviceType = classifyDeviceType(ctx.userAgent, input.viewportWidth);
    const browser = classifyBrowser(ctx.userAgent);
    const traffic = classifyTrafficSource({
      referrer: input.referrer,
      utmSource: input.utmSource,
      utmMedium: input.utmMedium,
      utmCampaign: input.utmCampaign,
      siteHost: ctx.siteHost,
    });

    const persisted = await this.repository.persistTrackingEvent({
      visitorId: ctx.visitorId,
      sessionId: ctx.sessionId,
      path: cleanPath,
      pageType,
      productSlug: inferredSlug,
      productId: input.productId ?? null,
      referrer: traffic.referrerHost,
      source: traffic.source,
      medium: traffic.medium,
      campaign: traffic.campaign,
      deviceType,
      browser,
      heartbeat: Boolean(input.heartbeat),
      now: ctx.now,
    });

    return {
      tracked: true,
      visitorId: persisted.visitorId,
      sessionId: persisted.sessionId,
      deduplicated: persisted.deduplicated,
    };
  }

  async getOverview(
    query: AnalyticsFilterQuery,
    now: Date = new Date()
  ): Promise<AnalyticsOverviewDto> {
    const range = resolveAnalyticsDateRange({
      preset: query.preset,
      startDate: query.startDate,
      endDate: query.endDate,
      now,
    });

    const todayKey = formatIstDateKey(now);
    const yesterdayKey = shiftIstDateKey(todayKey, -1);
    const todayFrom = istDayStart(todayKey);
    const todayTo = istDayEnd(todayKey);
    const yesterdayFrom = istDayStart(yesterdayKey);
    const yesterdayTo = istDayEnd(yesterdayKey);

    const activeSince = new Date(
      now.getTime() - ANALYTICS_ACTIVE_WINDOW_MINUTES * 60 * 1000
    );

    const weeklyLookbackStart = istDayStart(shiftIstDateKey(todayKey, -55));
    const weeklyFrom =
      range.from < weeklyLookbackStart ? range.from : weeklyLookbackStart;

    const monthlyLookbackStart = istDayStart(shiftIstDateKey(todayKey, -179));
    const monthlyFrom =
      range.from < monthlyLookbackStart ? range.from : monthlyLookbackStart;

    const [
      todayUnique,
      yesterdayUnique,
      todayViews,
      yesterdayViews,
      activeVisitors,
      currentSessions,
      previousSessions,
      currentNewVisitors,
      previousNewVisitors,
      currentReturningVisitors,
      previousReturningVisitors,
      dailyRaw,
      weeklyRaw,
      monthlyRaw,
    ] = await Promise.all([
      this.repository.countUniqueVisitorsInRange(todayFrom, todayTo),
      this.repository.countUniqueVisitorsInRange(yesterdayFrom, yesterdayTo),
      this.repository.countPageViewsInRange(todayFrom, todayTo),
      this.repository.countPageViewsInRange(yesterdayFrom, yesterdayTo),
      this.repository.countActiveVisitors(activeSince),
      this.repository.countSessionsInRange(range.from, range.to),
      this.repository.countSessionsInRange(range.prevFrom, range.prevTo),
      this.repository.countNewVisitorsInRange(range.from, range.to),
      this.repository.countNewVisitorsInRange(range.prevFrom, range.prevTo),
      this.repository.countReturningVisitorsInRange(range.from, range.to),
      this.repository.countReturningVisitorsInRange(range.prevFrom, range.prevTo),
      this.repository.getDailyAggregates(range.from, range.to),
      this.repository.getWeeklyAggregates(weeklyFrom, range.to),
      this.repository.getMonthlyAggregates(monthlyFrom, range.to),
    ]);

    const dailyMap = new Map(dailyRaw.map((row) => [row.dateKey, row]));
    const dailySeries = range.dayKeys.map((dateKey) => {
      const row = dailyMap.get(dateKey);
      const uniqueVisitors = row?.uniqueVisitors ?? 0;
      const newVisitors = Math.min(uniqueVisitors, row?.newVisitors ?? 0);
      const returningVisitors = Math.max(0, uniqueVisitors - newVisitors);
      return {
        dateKey,
        label: formatIstShortLabel(dateKey),
        uniqueVisitors,
        pageViews: row?.pageViews ?? 0,
        newVisitors,
        returningVisitors,
      };
    });

    const weeklySeries = weeklyRaw
      .filter((row) => Boolean(row.periodKey))
      .map((row) => ({
        periodKey: row.periodKey,
        label: `Wk ${formatIstShortLabel(row.periodKey)}`,
        uniqueVisitors: row.uniqueVisitors,
        pageViews: row.pageViews,
      }));

    const monthFormatter = new Intl.DateTimeFormat('en-IN', {
      timeZone: ANALYTICS_TIMEZONE,
      month: 'short',
      year: '2-digit',
    });
    const monthlySeries = monthlyRaw
      .filter((row) => Boolean(row.periodKey))
      .map((row) => ({
        periodKey: row.periodKey,
        label: monthFormatter.format(new Date(`${row.periodKey}-01T12:00:00.000+05:30`)),
        uniqueVisitors: row.uniqueVisitors,
        pageViews: row.pageViews,
      }));

    return {
      range: {
        preset: range.preset,
        label: range.label,
        startDate: range.startKey,
        endDate: range.endKey,
        timezone: ANALYTICS_TIMEZONE,
      },
      live: {
        activeVisitors,
        windowMinutes: ANALYTICS_ACTIVE_WINDOW_MINUTES,
        approximate: true,
        lastUpdatedAt: now.toISOString(),
      },
      kpis: {
        todayUniqueVisitors: buildKpiComparison(todayUnique, yesterdayUnique),
        todayPageViews: buildKpiComparison(todayViews, yesterdayViews),
        totalSessions: buildKpiComparison(currentSessions, previousSessions),
        newVisitors: buildKpiComparison(currentNewVisitors, previousNewVisitors),
        returningVisitors: buildKpiComparison(
          currentReturningVisitors,
          previousReturningVisitors
        ),
      },
      dailySeries,
      weeklySeries,
      monthlySeries,
    };
  }

  async getVisitors(
    query: AnalyticsFilterQuery,
    now: Date = new Date()
  ): Promise<AnalyticsPaginatedResult<AnalyticsVisitorSummaryDto>> {
    const range = resolveAnalyticsDateRange({
      preset: query.preset,
      startDate: query.startDate,
      endDate: query.endDate,
      now,
    });
    const { total, visitors } = await this.repository.listVisitorsPaginated({
      from: range.from,
      to: range.to,
      page: query.page,
      limit: query.limit,
    });

    const items: AnalyticsVisitorSummaryDto[] = visitors.map((v) => ({
      visitorRef: maskVisitorId(v.visitorId),
      firstVisitAt: v.firstVisitAt.toISOString(),
      lastVisitAt: v.lastVisitAt.toISOString(),
      sessionsCount: v._count.sessions,
      pageViewsCount: v._count.pageViews,
      latestDeviceType: v.sessions[0]?.deviceType ?? 'Desktop',
      latestSource: v.sessions[0]?.source ?? 'Direct',
      isReturning: v.firstVisitAt < range.from || v._count.sessions > 1,
    }));

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    };
  }

  async getPageViews(
    query: AnalyticsFilterQuery,
    now: Date = new Date()
  ): Promise<AnalyticsPaginatedResult<AnalyticsPageViewItemDto>> {
    const range = resolveAnalyticsDateRange({
      preset: query.preset,
      startDate: query.startDate,
      endDate: query.endDate,
      now,
    });
    const { total, rows } = await this.repository.listPageViewsPaginated({
      from: range.from,
      to: range.to,
      page: query.page,
      limit: query.limit,
    });

    const items: AnalyticsPageViewItemDto[] = rows.map((row) => ({
      id: row.id,
      visitorRef: maskVisitorId(row.visitorId),
      path: row.path,
      pageType: row.pageType,
      productName: row.product?.name ?? null,
      productSlug: row.product?.slug ?? null,
      viewedAt: row.viewedAt.toISOString(),
    }));

    return {
      items,
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    };
  }

  async getSources(
    query: AnalyticsFilterQuery,
    now: Date = new Date()
  ): Promise<AnalyticsSourceBreakdownItem[]> {
    const range = resolveAnalyticsDateRange({
      preset: query.preset,
      startDate: query.startDate,
      endDate: query.endDate,
      now,
    });
    const rows = await this.repository.getSourceAggregates(range.from, range.to);
    const totalSessions = rows.reduce((sum, row) => sum + row.sessions, 0);

    return rows.map((row) => ({
      source: row.source,
      medium: row.medium,
      campaign: row.campaign,
      sessions: row.sessions,
      uniqueVisitors: row.uniqueVisitors,
      percentage:
        totalSessions > 0
          ? Math.round((row.sessions / totalSessions) * 1000) / 10
          : 0,
    }));
  }

  async getDevices(
    query: AnalyticsFilterQuery,
    now: Date = new Date()
  ): Promise<AnalyticsDeviceBreakdownDto> {
    const range = resolveAnalyticsDateRange({
      preset: query.preset,
      startDate: query.startDate,
      endDate: query.endDate,
      now,
    });
    const { devices, browsers } = await this.repository.getDeviceAggregates(
      range.from,
      range.to
    );

    const totalDeviceSessions = devices.reduce((sum, d) => sum + d.sessions, 0);
    const totalBrowserSessions = browsers.reduce((sum, b) => sum + b.sessions, 0);

    return {
      devices: devices.map((d) => ({
        deviceType: d.deviceType,
        sessions: d.sessions,
        uniqueVisitors: d.uniqueVisitors,
        percentage:
          totalDeviceSessions > 0
            ? Math.round((d.sessions / totalDeviceSessions) * 1000) / 10
            : 0,
      })),
      browsers: browsers.map((b) => ({
        browser: b.browser,
        sessions: b.sessions,
        percentage:
          totalBrowserSessions > 0
            ? Math.round((b.sessions / totalBrowserSessions) * 1000) / 10
            : 0,
      })),
    };
  }

  async getTopPages(
    query: AnalyticsFilterQuery,
    now: Date = new Date()
  ): Promise<AnalyticsTopPageItem[]> {
    const range = resolveAnalyticsDateRange({
      preset: query.preset,
      startDate: query.startDate,
      endDate: query.endDate,
      now,
    });
    return this.repository.getTopPages(range.from, range.to, query.limit);
  }

  async getTopProducts(
    query: AnalyticsFilterQuery,
    now: Date = new Date()
  ): Promise<AnalyticsTopProductItem[]> {
    const range = resolveAnalyticsDateRange({
      preset: query.preset,
      startDate: query.startDate,
      endDate: query.endDate,
      now,
    });
    return this.repository.getTopProducts(range.from, range.to, query.limit);
  }

  async cleanupExpiredData(
    retentionDays: number,
    actorUserId: string,
    now: Date = new Date()
  ): Promise<AnalyticsCleanupResultDto> {
    const cutoff = new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000);
    const { deletedPageViews, deletedSessions } =
      await this.repository.deleteExpiredAnalyticsData(cutoff, actorUserId);

    return {
      retentionDays,
      cutoffDate: cutoff.toISOString(),
      deletedPageViews,
      deletedSessions,
    };
  }
}

export const analyticsService = new AnalyticsService();
