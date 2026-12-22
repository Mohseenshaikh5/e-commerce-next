export type AnalyticsDatePreset =
  | 'today'
  | 'yesterday'
  | '7d'
  | '30d'
  | '90d'
  | 'this_month'
  | 'last_month'
  | 'custom';

export type AnalyticsDeviceType = 'Mobile' | 'Tablet' | 'Desktop';
export type AnalyticsBrowser = 'Chrome' | 'Safari' | 'Firefox' | 'Edge' | 'Other';
export type AnalyticsPageType =
  | 'home'
  | 'shop'
  | 'category'
  | 'product'
  | 'cart'
  | 'checkout'
  | 'account'
  | 'other';

export interface AnalyticsKpiComparison {
  value: number;
  previousValue: number;
  deltaPercent: number | null;
  hasBaseline: boolean;
}

export interface AnalyticsDailyPoint {
  dateKey: string;
  label: string;
  uniqueVisitors: number;
  pageViews: number;
  newVisitors: number;
  returningVisitors: number;
}

export interface AnalyticsPeriodBucket {
  periodKey: string;
  label: string;
  uniqueVisitors: number;
  pageViews: number;
}

export interface AnalyticsOverviewDto {
  range: {
    preset: AnalyticsDatePreset;
    label: string;
    startDate: string;
    endDate: string;
    timezone: 'Asia/Kolkata';
  };
  live: {
    activeVisitors: number;
    windowMinutes: number;
    approximate: true;
    lastUpdatedAt: string;
  };
  kpis: {
    todayUniqueVisitors: AnalyticsKpiComparison;
    todayPageViews: AnalyticsKpiComparison;
    totalSessions: AnalyticsKpiComparison;
    newVisitors: AnalyticsKpiComparison;
    returningVisitors: AnalyticsKpiComparison;
  };
  dailySeries: AnalyticsDailyPoint[];
  weeklySeries: AnalyticsPeriodBucket[];
  monthlySeries: AnalyticsPeriodBucket[];
}

export interface AnalyticsVisitorSummaryDto {
  visitorRef: string;
  firstVisitAt: string;
  lastVisitAt: string;
  sessionsCount: number;
  pageViewsCount: number;
  latestDeviceType: string;
  latestSource: string;
  isReturning: boolean;
}

export interface AnalyticsPageViewItemDto {
  id: string;
  visitorRef: string;
  path: string;
  pageType: string;
  productName: string | null;
  productSlug: string | null;
  viewedAt: string;
}

export interface AnalyticsPaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AnalyticsSourceBreakdownItem {
  source: string;
  medium: string | null;
  campaign: string | null;
  sessions: number;
  uniqueVisitors: number;
  percentage: number;
}

export interface AnalyticsDeviceBreakdownDto {
  devices: Array<{
    deviceType: string;
    sessions: number;
    uniqueVisitors: number;
    percentage: number;
  }>;
  browsers: Array<{
    browser: string;
    sessions: number;
    percentage: number;
  }>;
}

export interface AnalyticsTopPageItem {
  path: string;
  pageType: string;
  views: number;
  uniqueVisitors: number;
}

export interface AnalyticsTopProductItem {
  productId: string;
  name: string;
  slug: string;
  views: number;
  uniqueVisitors: number;
}

export interface AnalyticsCleanupResultDto {
  retentionDays: number;
  cutoffDate: string;
  deletedPageViews: number;
  deletedSessions: number;
}
