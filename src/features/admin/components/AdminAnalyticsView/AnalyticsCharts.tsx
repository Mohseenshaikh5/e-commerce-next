'use client';

import * as React from 'react';
import {
  Box,
  Card,
  Chip,
  LinearProgress,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import DevicesOutlinedIcon from '@mui/icons-material/DevicesOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import { EmptyState, QueryErrorState } from '@/components/common';
import type {
  AnalyticsDailyPoint,
  AnalyticsDeviceBreakdownDto,
  AnalyticsPeriodBucket,
  AnalyticsSourceBreakdownItem,
} from '@/types/analytics';
import type { AnalyticsChartTab } from './AdminAnalyticsView.types';
import { analyticsStyles as styles } from './AdminAnalyticsView.styles';

function formatCount(n: number): string {
  return new Intl.NumberFormat('en-IN').format(n);
}

interface TrafficTrendChartProps {
  chartTab: AnalyticsChartTab;
  onTabChange: (tab: AnalyticsChartTab) => void;
  dailySeries: AnalyticsDailyPoint[];
  weeklySeries: AnalyticsPeriodBucket[];
  monthlySeries: AnalyticsPeriodBucket[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export const TrafficTrendChart: React.FC<TrafficTrendChartProps> = ({
  chartTab,
  onTabChange,
  dailySeries,
  weeklySeries,
  monthlySeries,
  isLoading,
  isError,
  onRetry,
}) => {
  const bars = React.useMemo(() => {
    if (chartTab === 'daily_visitors') {
      return dailySeries.map((d) => ({
        key: d.dateKey,
        label: d.label,
        value: d.uniqueVisitors,
        tooltip: `${d.label}: ${formatCount(d.uniqueVisitors)} unique visitors (${formatCount(d.pageViews)} views)`,
      }));
    }
    if (chartTab === 'daily_views') {
      return dailySeries.map((d) => ({
        key: d.dateKey,
        label: d.label,
        value: d.pageViews,
        tooltip: `${d.label}: ${formatCount(d.pageViews)} page views (${formatCount(d.uniqueVisitors)} visitors)`,
      }));
    }
    if (chartTab === 'weekly') {
      return weeklySeries.map((w) => ({
        key: w.periodKey,
        label: w.label,
        value: w.uniqueVisitors,
        tooltip: `${w.label}: ${formatCount(w.uniqueVisitors)} unique visitors (${formatCount(w.pageViews)} views)`,
      }));
    }
    return monthlySeries.map((m) => ({
      key: m.periodKey,
      label: m.label,
      value: m.uniqueVisitors,
      tooltip: `${m.label}: ${formatCount(m.uniqueVisitors)} unique visitors (${formatCount(m.pageViews)} views)`,
    }));
  }, [chartTab, dailySeries, weeklySeries, monthlySeries]);

  const maxVal = Math.max(...bars.map((b) => b.value), 1);
  const hasAnyTraffic = bars.some((b) => b.value > 0);

  return (
    <Card sx={styles.surfaceCard} role="region" aria-label="Traffic trends chart">
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 1.5,
          mb: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Visitor &amp; Page-View Trends
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Aggregated in Asia/Kolkata (IST)
          </Typography>
        </Box>

        <Tabs
          value={chartTab}
          onChange={(_, val) => onTabChange(val)}
          variant="scrollable"
          scrollButtons="auto"
          aria-label="Analytics trend granularity"
          sx={{ minHeight: 36 }}
        >
          <Tab value="daily_visitors" label="Daily Visitors" sx={{ minHeight: 36, py: 0.5 }} />
          <Tab value="daily_views" label="Daily Views" sx={{ minHeight: 36, py: 0.5 }} />
          <Tab value="weekly" label="Weekly" sx={{ minHeight: 36, py: 0.5 }} />
          <Tab value="monthly" label="Monthly" sx={{ minHeight: 36, py: 0.5 }} />
        </Tabs>
      </Box>

      {isLoading ? (
        <Skeleton variant="rounded" height={210} sx={{ borderRadius: '1px' }} />
      ) : isError ? (
        <QueryErrorState
          title="Unable to load traffic chart"
          message="Could not load visitor trend data."
          onRetry={onRetry}
        />
      ) : !hasAnyTraffic ? (
        <EmptyState
          title="No visitor traffic yet"
          description="Once visitors browse your storefront, daily, weekly, and monthly visitor bars will appear here."
        />
      ) : (
        <Box sx={styles.chartScrollWrap}>
          {bars.map((bar, idx) => {
            const pct = Math.max(4, Math.round((bar.value / maxVal) * 100));
            const showLabel = bars.length <= 14 || idx % Math.ceil(bars.length / 10) === 0 || idx === bars.length - 1;
            return (
              <Tooltip key={bar.key} title={bar.tooltip} arrow placement="top">
                <Box
                  sx={styles.chartBarCol}
                  tabIndex={0}
                  role="img"
                  aria-label={bar.tooltip}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.6875rem',
                      fontWeight: 600,
                      color: 'text.primary',
                      mb: 0.5,
                    }}
                  >
                    {bar.value > 0 ? formatCount(bar.value) : ''}
                  </Typography>
                  <Box
                    className="bar-rect"
                    sx={{
                      width: '100%',
                      maxWidth: 34,
                      height: `${pct}%`,
                      backgroundColor:
                        chartTab === 'daily_views' ? '#B8935A' : 'primary.main',
                      borderRadius: '3px 3px 0 0',
                      transition: 'height 0.35s ease, opacity 0.2s ease',
                      opacity: bar.value === 0 ? 0.2 : 1,
                      '&:hover': { opacity: 0.82 },
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: '0.675rem',
                      color: 'text.secondary',
                      mt: 0.75,
                      whiteSpace: 'nowrap',
                      visibility: showLabel ? 'visible' : 'hidden',
                    }}
                  >
                    {bar.label}
                  </Typography>
                </Box>
              </Tooltip>
            );
          })}
        </Box>
      )}
    </Card>
  );
};

interface NewVsReturningCardProps {
  dailySeries: AnalyticsDailyPoint[];
  newCount: number;
  returningCount: number;
  isLoading: boolean;
}

export const NewVsReturningCard: React.FC<NewVsReturningCardProps> = ({
  dailySeries,
  newCount,
  returningCount,
  isLoading,
}) => {
  const total = newCount + returningCount;
  const newPct = total > 0 ? Math.round((newCount / total) * 1000) / 10 : 0;
  const retPct = total > 0 ? Math.round((returningCount / total) * 1000) / 10 : 0;
  const maxDay = Math.max(
    ...dailySeries.map((d) => d.newVisitors + d.returningVisitors),
    1
  );

  return (
    <Card sx={styles.surfaceCard} role="region" aria-label="New vs returning visitors">
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
        New vs Returning Visitors
      </Typography>
      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2 }}>
        First-time visitors vs repeat store visitors in selected period
      </Typography>

      {isLoading ? (
        <Skeleton variant="rounded" height={200} sx={{ borderRadius: '1px' }} />
      ) : total === 0 ? (
        <EmptyState
          title="No visitor split yet"
          description="New and returning visitor ratios appear as soon as traffic is recorded."
        />
      ) : (
        <Stack spacing={2}>
          <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                New: {formatCount(newCount)} ({newPct}%)
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#4C6657' }}>
                Returning: {formatCount(returningCount)} ({retPct}%)
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                height: 12,
                width: '100%',
                overflow: 'hidden',
                borderRadius: '2px',
                backgroundColor: '#EFE3D2',
              }}
            >
              <Box sx={{ width: `${newPct}%`, backgroundColor: 'primary.main' }} />
              <Box sx={{ width: `${retPct}%`, backgroundColor: '#4C6657' }} />
            </Box>
          </Box>

          <Box sx={{ ...styles.chartScrollWrap, height: 140, pt: 1 }}>
            {dailySeries.slice(-14).map((d) => {
              const totalDay = d.newVisitors + d.returningVisitors;
              const newH = Math.round((d.newVisitors / maxDay) * 100);
              const retH = Math.round((d.returningVisitors / maxDay) * 100);
              const tip = `${d.label}: ${d.newVisitors} new, ${d.returningVisitors} returning`;
              return (
                <Tooltip key={d.dateKey} title={tip} arrow>
                  <Box
                    sx={styles.chartBarCol}
                    tabIndex={0}
                    role="img"
                    aria-label={tip}
                  >
                    <Box
                      className="bar-rect"
                      sx={{
                        width: '100%',
                        maxWidth: 26,
                        height: `${Math.max(totalDay > 0 ? 6 : 2, newH + retH)}%`,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                        overflow: 'hidden',
                        borderRadius: '2px 2px 0 0',
                      }}
                    >
                      {d.returningVisitors > 0 && (
                        <Box
                          sx={{
                            flexGrow: retH,
                            backgroundColor: '#4C6657',
                          }}
                        />
                      )}
                      {d.newVisitors > 0 && (
                        <Box
                          sx={{
                            flexGrow: newH,
                            backgroundColor: 'primary.main',
                          }}
                        />
                      )}
                    </Box>
                    <Typography
                      variant="caption"
                      sx={{ fontSize: '0.625rem', color: 'text.secondary', mt: 0.5 }}
                    >
                      {d.label}
                    </Typography>
                  </Box>
                </Tooltip>
              );
            })}
          </Box>
        </Stack>
      )}
    </Card>
  );
};

interface DeviceBreakdownCardProps {
  data?: AnalyticsDeviceBreakdownDto;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export const DeviceBreakdownCard: React.FC<DeviceBreakdownCardProps> = ({
  data,
  isLoading,
  isError,
  onRetry,
}) => {
  const devices = data?.devices ?? [];
  const browsers = data?.browsers ?? [];

  return (
    <Card sx={styles.surfaceCard} role="region" aria-label="Device and browser breakdown">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <DevicesOutlinedIcon fontSize="small" color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Devices &amp; Browsers
        </Typography>
      </Box>

      {isLoading ? (
        <Stack spacing={1.5}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="rounded" height={34} />
          ))}
        </Stack>
      ) : isError ? (
        <QueryErrorState
          title="Unable to load devices"
          message="Device breakdown could not be loaded."
          onRetry={onRetry}
        />
      ) : devices.length === 0 ? (
        <EmptyState
          title="No device data yet"
          description="Mobile, Desktop, and Tablet splits appear once sessions are recorded."
        />
      ) : (
        <Stack spacing={2.5}>
          <Stack spacing={1.5}>
            {devices.map((item) => (
              <Box key={item.deviceType}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    mb: 0.5,
                  }}
                >
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {item.deviceType}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {formatCount(item.sessions)} sessions · {item.percentage}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(100, item.percentage)}
                  sx={{
                    height: 8,
                    borderRadius: '2px',
                    backgroundColor: '#F3E1DC',
                  }}
                />
              </Box>
            ))}
          </Stack>

          {browsers.length > 0 && (
            <Box>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', display: 'block', mb: 1 }}
              >
                Browsers
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {browsers.map((b) => (
                  <Chip
                    key={b.browser}
                    size="small"
                    variant="outlined"
                    label={`${b.browser} (${b.percentage}%)`}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Stack>
      )}
    </Card>
  );
};

interface SourceBreakdownCardProps {
  sources: AnalyticsSourceBreakdownItem[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
}

export const SourceBreakdownCard: React.FC<SourceBreakdownCardProps> = ({
  sources,
  isLoading,
  isError,
  onRetry,
}) => {
  return (
    <Card sx={styles.surfaceCard} role="region" aria-label="Traffic source breakdown">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <PublicOutlinedIcon fontSize="small" color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Traffic Sources &amp; UTM Campaigns
        </Typography>
      </Box>

      {isLoading ? (
        <Stack spacing={1.5}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} variant="rounded" height={34} />
          ))}
        </Stack>
      ) : isError ? (
        <QueryErrorState
          title="Unable to load traffic sources"
          message="Could not fetch referrer and UTM source breakdown."
          onRetry={onRetry}
        />
      ) : sources.length === 0 ? (
        <EmptyState
          title="No source data yet"
          description="Direct, Search, Social, Referral, and UTM campaign metrics will appear here."
        />
      ) : (
        <Stack spacing={1.5}>
          {sources.slice(0, 8).map((item, idx) => (
            <Box key={`${item.source}-${item.medium}-${item.campaign}-${idx}`}>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: 1,
                  mb: 0.5,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                    {item.source}
                    {item.medium ? ` / ${item.medium}` : ''}
                  </Typography>
                  {item.campaign && (
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Campaign: {item.campaign}
                    </Typography>
                  )}
                </Box>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
                >
                  {formatCount(item.sessions)} sessions ({item.percentage}%)
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={Math.min(100, item.percentage)}
                sx={{
                  height: 8,
                  borderRadius: '2px',
                  backgroundColor: '#EFE3D2',
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: '#4C6657',
                  },
                }}
              />
            </Box>
          ))}
        </Stack>
      )}
    </Card>
  );
};
