'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  Card,
  Chip,
  FormControlLabel,
  Grid,
  LinearProgress,
  Pagination,
  Skeleton,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import RefreshOutlinedIcon from '@mui/icons-material/RefreshOutlined';
import CleaningServicesOutlinedIcon from '@mui/icons-material/CleaningServicesOutlined';
import OpenInNewOutlinedIcon from '@mui/icons-material/OpenInNewOutlined';
import {
  ActionButton,
  ConfirmDialog,
  EmptyState,
  QueryErrorState,
} from '@/components/common';
import type { AnalyticsKpiComparison } from '@/types/analytics';
import type { AdminAnalyticsViewProps } from './AdminAnalyticsView.types';
import { analyticsStyles as styles } from './AdminAnalyticsView.styles';
import { ANALYTICS_PRESETS, useAdminAnalytics } from './useAdminAnalytics';
import {
  DeviceBreakdownCard,
  NewVsReturningCard,
  SourceBreakdownCard,
  TrafficTrendChart,
} from './AnalyticsCharts';

function formatNumber(n: number): string {
  return new Intl.NumberFormat('en-IN').format(n);
}

function formatIstDateTime(iso: string): string {
  return new Date(iso).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function renderDeltaChip(metric?: AnalyticsKpiComparison, comparisonLabel = 'vs prev period') {
  if (!metric || !metric.hasBaseline || metric.deltaPercent === null) {
    return (
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        No prior period baseline
      </Typography>
    );
  }
  const positive = metric.deltaPercent > 0;
  const neutral = metric.deltaPercent === 0;
  const prefix = positive ? '+' : '';
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
      <Chip
        size="small"
        label={`${prefix}${metric.deltaPercent}%`}
        sx={{
          height: 20,
          fontSize: '0.7rem',
          fontWeight: 700,
          backgroundColor: neutral
            ? '#EFE3D2'
            : positive
              ? '#E0ECE3'
              : '#F6DADD',
          color: neutral ? '#6B5A57' : positive ? '#4C6657' : '#9A2E3B',
        }}
      />
      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
        {comparisonLabel} ({formatNumber(metric.previousValue)})
      </Typography>
    </Box>
  );
}

export const AdminAnalyticsView: React.FC<AdminAnalyticsViewProps> = () => {
  const {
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
  } = useAdminAnalytics();

  const overview = overviewQuery.data;
  const isInitialLoading = overviewQuery.isLoading;
  const isRefreshing =
    overviewQuery.isFetching ||
    sourcesQuery.isFetching ||
    devicesQuery.isFetching ||
    topPagesQuery.isFetching ||
    topProductsQuery.isFetching;

  return (
    <Box sx={styles.root}>
      {/* Page Header */}
      <Box sx={styles.headerRow}>
        <Box>
          <Typography variant="h3" component="h1" sx={styles.title}>
            Website Visitor Analytics
          </Typography>
          <Typography variant="body2" sx={styles.subtitle}>
            Privacy-first, cookie-based storefront traffic insights in Asia/Kolkata (IST).
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} flexWrap="wrap" alignItems="center">
          <ActionButton
            variant="outlined"
            size="small"
            startIcon={<RefreshOutlinedIcon />}
            onClick={handleRefreshAll}
            loading={isRefreshing && !isInitialLoading}
            loadingText="Refreshing..."
          >
            Refresh
          </ActionButton>

          {canManageRetention && (
            <ActionButton
              variant="outlined"
              size="small"
              color="secondary"
              startIcon={<CleaningServicesOutlinedIcon />}
              onClick={() => setCleanupDialogOpen(true)}
            >
              Retention Cleanup
            </ActionButton>
          )}
        </Stack>
      </Box>

      {/* Live Visitors Bar */}
      <Card sx={styles.liveBanner} role="region" aria-label="Live active visitors">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Box
            sx={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: '#4C6657',
              boxShadow: '0 0 0 4px rgba(76, 102, 87, 0.18)',
            }}
          />
          <Typography variant="body1" sx={{ fontWeight: 700 }}>
            {isInitialLoading
              ? 'Checking live visitors...'
              : `${formatNumber(overview?.live.activeVisitors ?? 0)} currently active`}
          </Typography>
          <Chip
            size="small"
            label="Approximate · Last 5 min"
            variant="outlined"
            sx={{ fontSize: '0.7rem' }}
          />
          {overview?.live.lastUpdatedAt && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Last updated: {formatIstDateTime(overview.live.lastUpdatedAt)} IST
            </Typography>
          )}
        </Box>

        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
          }
          label={
            <Typography variant="caption" sx={{ fontWeight: 500 }}>
              Auto-refresh (30s)
            </Typography>
          }
          sx={{ m: 0 }}
        />
      </Card>

      {/* Date Filters */}
      <Card sx={styles.filterBar} role="region" aria-label="Date range filter">
        <Box sx={styles.presetGroup}>
          {ANALYTICS_PRESETS.map((opt) => (
            <Button
              key={opt.value}
              size="small"
              variant={preset === opt.value ? 'contained' : 'outlined'}
              onClick={() => handlePresetChange(opt.value)}
              sx={{
                textTransform: 'none',
                minHeight: 34,
                px: 1.5,
              }}
            >
              {opt.label}
            </Button>
          ))}
        </Box>

        {preset === 'custom' && (
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.25}
            alignItems="center"
          >
            <TextField
              label="From (IST)"
              type="date"
              size="small"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="To (IST)"
              type="date"
              size="small"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        )}
      </Card>

      {isRefreshing && !isInitialLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: '1px' }} aria-label="Updating analytics" />
      )}

      {/* KPI Summary Cards */}
      {overviewQuery.isError ? (
        <Box sx={{ mb: 3 }}>
          <QueryErrorState
            title="Unable to load analytics overview"
            message="Please retry fetching visitor KPIs."
            onRetry={overviewQuery.refetch}
          />
        </Box>
      ) : (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {[
            {
              title: "Today's Unique Visitors",
              metric: overview?.kpis.todayUniqueVisitors,
              compare: 'vs yesterday',
            },
            {
              title: "Today's Total Page Views",
              metric: overview?.kpis.todayPageViews,
              compare: 'vs yesterday',
            },
            {
              title: 'Currently Active Visitors (Approx.)',
              rawValue: overview?.live.activeVisitors ?? 0,
              note: 'Active within last 5 minutes',
            },
            {
              title: 'Total Sessions',
              metric: overview?.kpis.totalSessions,
              compare: 'vs prior period',
            },
            {
              title: 'New Visitors',
              metric: overview?.kpis.newVisitors,
              compare: 'vs prior period',
            },
            {
              title: 'Returning Visitors',
              metric: overview?.kpis.returningVisitors,
              compare: 'vs prior period',
            },
          ].map((card) => (
            <Grid item xs={12} sm={6} md={4} lg={2} key={card.title}>
              <Card sx={styles.kpiCard}>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', fontWeight: 500 }}
                >
                  {card.title}
                </Typography>

                {isInitialLoading ? (
                  <Skeleton variant="text" width="60%" height={40} />
                ) : (
                  <Typography variant="h4" sx={styles.kpiValue}>
                    {formatNumber(
                      card.metric ? card.metric.value : card.rawValue ?? 0
                    )}
                  </Typography>
                )}

                {isInitialLoading ? (
                  <Skeleton variant="text" width="80%" height={20} />
                ) : card.note ? (
                  <Typography variant="caption" sx={{ color: '#4C6657', fontWeight: 600 }}>
                    {card.note}
                  </Typography>
                ) : (
                  renderDeltaChip(card.metric, card.compare)
                )}
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Primary Charts */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={7}>
          <TrafficTrendChart
            chartTab={chartTab}
            onTabChange={setChartTab}
            dailySeries={overview?.dailySeries ?? []}
            weeklySeries={overview?.weeklySeries ?? []}
            monthlySeries={overview?.monthlySeries ?? []}
            isLoading={isInitialLoading}
            isError={overviewQuery.isError}
            onRetry={overviewQuery.refetch}
          />
        </Grid>
        <Grid item xs={12} lg={5}>
          <NewVsReturningCard
            dailySeries={overview?.dailySeries ?? []}
            newCount={overview?.kpis.newVisitors.value ?? 0}
            returningCount={overview?.kpis.returningVisitors.value ?? 0}
            isLoading={isInitialLoading}
          />
        </Grid>
      </Grid>

      {/* Devices & Sources */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <DeviceBreakdownCard
            data={devicesQuery.data}
            isLoading={devicesQuery.isLoading}
            isError={devicesQuery.isError}
            onRetry={devicesQuery.refetch}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SourceBreakdownCard
            sources={sourcesQuery.data ?? []}
            isLoading={sourcesQuery.isLoading}
            isError={sourcesQuery.isError}
            onRetry={sourcesQuery.refetch}
          />
        </Grid>
      </Grid>

      {/* Top Visited Pages & Most Viewed Products */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={6}>
          <Card sx={styles.surfaceCard} role="region" aria-label="Top visited pages">
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Top Visited Pages
            </Typography>
            {topPagesQuery.isLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={36} />
                ))}
              </Stack>
            ) : topPagesQuery.isError ? (
              <QueryErrorState
                title="Unable to load top pages"
                message="Could not fetch page view rankings."
                onRetry={topPagesQuery.refetch}
              />
            ) : (topPagesQuery.data?.length ?? 0) === 0 ? (
              <EmptyState
                title="No page views yet"
                description="Most visited storefront pages will appear once visitors browse."
              />
            ) : (
              <>
                <Stack spacing={1.25} sx={{ display: { xs: 'flex', sm: 'none' } }}>
                  {topPagesQuery.data!.map((row) => (
                    <Box key={row.path} sx={styles.mobileItemCard}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                        {row.path}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {row.pageType} · {formatNumber(row.views)} views ·{' '}
                        {formatNumber(row.uniqueVisitors)} unique visitors
                      </Typography>
                    </Box>
                  ))}
                </Stack>
                <TableContainer sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Page Path</TableCell>
                        <TableCell>Type</TableCell>
                        <TableCell align="right">Views</TableCell>
                        <TableCell align="right">Unique</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topPagesQuery.data!.map((row) => (
                        <TableRow key={row.path} hover>
                          <TableCell sx={{ fontWeight: 500, maxWidth: 240 }} >
                            <Typography variant="body2" noWrap>
                              {row.path}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            <Chip size="small" label={row.pageType} variant="outlined" />
                          </TableCell>
                          <TableCell align="right">{formatNumber(row.views)}</TableCell>
                          <TableCell align="right">
                            {formatNumber(row.uniqueVisitors)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card sx={styles.surfaceCard} role="region" aria-label="Most viewed products">
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
              Most Viewed Products
            </Typography>
            {topProductsQuery.isLoading ? (
              <Stack spacing={1}>
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} variant="rounded" height={36} />
                ))}
              </Stack>
            ) : topProductsQuery.isError ? (
              <QueryErrorState
                title="Unable to load top products"
                message="Could not fetch product view rankings."
                onRetry={topProductsQuery.refetch}
              />
            ) : (topProductsQuery.data?.length ?? 0) === 0 ? (
              <EmptyState
                title="No product views yet"
                description="Product detail view counts will appear when shoppers view products."
              />
            ) : (
              <>
                <Stack spacing={1.25} sx={{ display: { xs: 'flex', sm: 'none' } }}>
                  {topProductsQuery.data!.map((prod) => (
                    <Box key={prod.productId} sx={styles.mobileItemCard}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }} noWrap>
                        {prod.name}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {formatNumber(prod.views)} views ·{' '}
                        {formatNumber(prod.uniqueVisitors)} unique visitors
                      </Typography>
                    </Box>
                  ))}
                </Stack>
                <TableContainer sx={{ display: { xs: 'none', sm: 'block' } }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Product</TableCell>
                        <TableCell align="right">Views</TableCell>
                        <TableCell align="right">Unique</TableCell>
                        <TableCell align="right">Link</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {topProductsQuery.data!.map((prod) => (
                        <TableRow key={prod.productId} hover>
                          <TableCell sx={{ maxWidth: 240 }}>
                            <Typography variant="body2" sx={{ fontWeight: 500 }} noWrap>
                              {prod.name}
                            </Typography>
                          </TableCell>
                          <TableCell align="right">{formatNumber(prod.views)}</TableCell>
                          <TableCell align="right">
                            {formatNumber(prod.uniqueVisitors)}
                          </TableCell>
                          <TableCell align="right">
                            <Button
                              component={Link}
                              href={`/product/${encodeURIComponent(prod.slug)}`}
                              size="small"
                              endIcon={<OpenInNewOutlinedIcon fontSize="inherit" />}
                            >
                              View
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </>
            )}
          </Card>
        </Grid>
      </Grid>

      {/* Paginated Anonymized Activity Log */}
      <Card sx={styles.surfaceCard} role="region" aria-label="Anonymized visitor activity">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            justifyContent: 'space-between',
            alignItems: { xs: 'flex-start', sm: 'center' },
            gap: 1.5,
            mb: 2,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Recent Anonymized Activity
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              No IP addresses or personal customer data stored.
            </Typography>
          </Box>

          <Tabs
            value={activityTab}
            onChange={(_, val) => setActivityTab(val)}
            aria-label="Recent activity tabs"
          >
            <Tab value="page_views" label="Page Views" />
            <Tab value="visitors" label="Anonymous Visitors" />
          </Tabs>
        </Box>

        {activityTab === 'page_views' ? (
          pageViewsQuery.isLoading ? (
            <Stack spacing={1}>
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} variant="rounded" height={36} />
              ))}
            </Stack>
          ) : pageViewsQuery.isError ? (
            <QueryErrorState
              title="Unable to load page views"
              message="Could not fetch recent page-view events."
              onRetry={pageViewsQuery.refetch}
            />
          ) : (pageViewsQuery.data?.items.length ?? 0) === 0 ? (
            <EmptyState
              title="No recorded page views in this range"
              description="Try expanding the date range or wait for live storefront visits."
            />
          ) : (
            <>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Visitor</TableCell>
                      <TableCell>Path</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Product</TableCell>
                      <TableCell align="right">Viewed At (IST)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {pageViewsQuery.data!.items.map((item) => (
                      <TableRow key={item.id} hover>
                        <TableCell>
                          <Chip size="small" label={item.visitorRef} variant="outlined" />
                        </TableCell>
                        <TableCell>{item.path}</TableCell>
                        <TableCell>{item.pageType}</TableCell>
                        <TableCell>{item.productName || '—'}</TableCell>
                        <TableCell align="right">
                          {formatIstDateTime(item.viewedAt)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {(pageViewsQuery.data?.totalPages ?? 1) > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                  <Pagination
                    page={viewsPage}
                    count={pageViewsQuery.data?.totalPages ?? 1}
                    onChange={(_, page) => setViewsPage(page)}
                    color="primary"
                    size="small"
                  />
                </Box>
              )}
            </>
          )
        ) : visitorsQuery.isLoading ? (
          <Stack spacing={1}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rounded" height={36} />
            ))}
          </Stack>
        ) : visitorsQuery.isError ? (
          <QueryErrorState
            title="Unable to load visitors"
            message="Could not fetch anonymized visitor summaries."
            onRetry={visitorsQuery.refetch}
          />
        ) : (visitorsQuery.data?.items.length ?? 0) === 0 ? (
          <EmptyState
            title="No visitors in this range"
            description="Visitor session summaries appear once traffic is recorded."
          />
        ) : (
          <>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Visitor</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Device</TableCell>
                    <TableCell>Source</TableCell>
                    <TableCell align="right">Sessions</TableCell>
                    <TableCell align="right">Views</TableCell>
                    <TableCell align="right">Last Visit (IST)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {visitorsQuery.data!.items.map((v) => (
                    <TableRow key={v.visitorRef} hover>
                      <TableCell>
                        <Chip size="small" label={v.visitorRef} variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={v.isReturning ? 'Returning' : 'New'}
                          color={v.isReturning ? 'success' : 'primary'}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{v.latestDeviceType}</TableCell>
                      <TableCell>{v.latestSource}</TableCell>
                      <TableCell align="right">{formatNumber(v.sessionsCount)}</TableCell>
                      <TableCell align="right">{formatNumber(v.pageViewsCount)}</TableCell>
                      <TableCell align="right">
                        {formatIstDateTime(v.lastVisitAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {(visitorsQuery.data?.totalPages ?? 1) > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <Pagination
                  page={visitorsPage}
                  count={visitorsQuery.data?.totalPages ?? 1}
                  onChange={(_, page) => setVisitorsPage(page)}
                  color="primary"
                  size="small"
                />
              </Box>
            )}
          </>
        )}
      </Card>

      {/* Owner-only Retention Cleanup Dialog */}
      <ConfirmDialog
        open={cleanupDialogOpen}
        title="Clean Up Expired Analytics Events"
        message={`This OWNER-only maintenance action permanently removes raw analytics page views and idle sessions older than ${retentionDays} days. Aggregated recent data and all commerce records remain untouched.`}
        confirmText="Run Cleanup"
        onConfirm={handleConfirmCleanup}
        onCancel={() => setCleanupDialogOpen(false)}
        severity="primary"
        loading={isCleaningUp}
      />
    </Box>
  );
};
