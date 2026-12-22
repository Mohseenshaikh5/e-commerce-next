'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectAdminUser } from '@/features/auth';
import { showNotification } from '@/features/ui/uiSlice';
import {
  useCleanupAnalyticsDataMutation,
  useGetVisitorAnalyticsDevicesQuery,
  useGetVisitorAnalyticsOverviewQuery,
  useGetVisitorAnalyticsPageViewsQuery,
  useGetVisitorAnalyticsSourcesQuery,
  useGetVisitorAnalyticsTopPagesQuery,
  useGetVisitorAnalyticsTopProductsQuery,
  useGetVisitorAnalyticsVisitorsQuery,
} from '@/store/api/analyticsApi';
import type { AnalyticsDatePreset } from '@/types/analytics';
import type {
  AnalyticsActivityTab,
  AnalyticsChartTab,
} from './AdminAnalyticsView.types';

function todayIstInputValue(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export const ANALYTICS_PRESETS: Array<{ value: AnalyticsDatePreset; label: string }> = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '90d', label: 'Last 90 Days' },
  { value: 'this_month', label: 'This Month' },
  { value: 'last_month', label: 'Last Month' },
  { value: 'custom', label: 'Custom Range' },
];

export function useAdminAnalytics() {
  const dispatch = useAppDispatch();
  const adminUser = useAppSelector(selectAdminUser);
  const canManageRetention = adminUser?.role === 'admin';

  const [preset, setPreset] = React.useState<AnalyticsDatePreset>('7d');
  const [customStartDate, setCustomStartDate] = React.useState<string>(todayIstInputValue);
  const [customEndDate, setCustomEndDate] = React.useState<string>(todayIstInputValue);
  const [autoRefresh, setAutoRefresh] = React.useState<boolean>(true);
  const [chartTab, setChartTab] = React.useState<AnalyticsChartTab>('daily_visitors');
  const [activityTab, setActivityTab] = React.useState<AnalyticsActivityTab>('page_views');
  const [viewsPage, setViewsPage] = React.useState<number>(1);
  const [visitorsPage, setVisitorsPage] = React.useState<number>(1);
  const [cleanupDialogOpen, setCleanupDialogOpen] = React.useState<boolean>(false);
  const retentionDays = 90;

  const baseParams = React.useMemo(
    () => ({
      preset,
      ...(preset === 'custom'
        ? { startDate: customStartDate, endDate: customEndDate }
        : {}),
    }),
    [preset, customStartDate, customEndDate]
  );

  const overviewQuery = useGetVisitorAnalyticsOverviewQuery(baseParams, {
    pollingInterval: autoRefresh ? 30_000 : 0,
    skipPollingIfUnfocused: true,
  });

  const sourcesQuery = useGetVisitorAnalyticsSourcesQuery(baseParams);
  const devicesQuery = useGetVisitorAnalyticsDevicesQuery(baseParams);
  const topPagesQuery = useGetVisitorAnalyticsTopPagesQuery({
    ...baseParams,
    limit: 10,
  });
  const topProductsQuery = useGetVisitorAnalyticsTopProductsQuery({
    ...baseParams,
    limit: 10,
  });
  const pageViewsQuery = useGetVisitorAnalyticsPageViewsQuery({
    ...baseParams,
    page: viewsPage,
    limit: 10,
  });
  const visitorsQuery = useGetVisitorAnalyticsVisitorsQuery({
    ...baseParams,
    page: visitorsPage,
    limit: 10,
  });

  const [triggerCleanup, { isLoading: isCleaningUp }] =
    useCleanupAnalyticsDataMutation();

  const handlePresetChange = React.useCallback((nextPreset: AnalyticsDatePreset) => {
    setPreset(nextPreset);
    setViewsPage(1);
    setVisitorsPage(1);
  }, []);

  const handleRefreshAll = React.useCallback(async () => {
    await Promise.all([
      overviewQuery.refetch(),
      sourcesQuery.refetch(),
      devicesQuery.refetch(),
      topPagesQuery.refetch(),
      topProductsQuery.refetch(),
      pageViewsQuery.refetch(),
      visitorsQuery.refetch(),
    ]);
  }, [
    overviewQuery,
    sourcesQuery,
    devicesQuery,
    topPagesQuery,
    topProductsQuery,
    pageViewsQuery,
    visitorsQuery,
  ]);

  const handleConfirmCleanup = React.useCallback(async () => {
    try {
      const res = await triggerCleanup({ retentionDays }).unwrap();
      setCleanupDialogOpen(false);
      dispatch(
        showNotification({
          message: `Cleaned up ${res.deletedPageViews} old page views and ${res.deletedSessions} sessions.`,
          severity: 'success',
        })
      );
    } catch (err: unknown) {
      const message =
        (err as { data?: { error?: { message?: string } } })?.data?.error
          ?.message || 'Unable to run analytics retention cleanup.';
      dispatch(showNotification({ message, severity: 'error' }));
    }
  }, [triggerCleanup, retentionDays, dispatch]);

  return {
    canManageRetention,
    preset,
    customStartDate,
    customEndDate,
    setCustomStartDate,
    setCustomEndDate,
    handlePresetChange,
    autoRefresh,
    setAutoRefresh,
    chartTab,
    setChartTab,
    activityTab,
    setActivityTab,
    viewsPage,
    setViewsPage,
    visitorsPage,
    setVisitorsPage,
    cleanupDialogOpen,
    setCleanupDialogOpen,
    retentionDays,
    isCleaningUp,
    handleRefreshAll,
    handleConfirmCleanup,
    overviewQuery,
    sourcesQuery,
    devicesQuery,
    topPagesQuery,
    topProductsQuery,
    pageViewsQuery,
    visitorsQuery,
  };
}
