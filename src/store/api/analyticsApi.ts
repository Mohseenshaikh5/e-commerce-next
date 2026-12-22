import { baseApi } from './baseApi';
import type {
  AnalyticsCleanupResultDto,
  AnalyticsDatePreset,
  AnalyticsDeviceBreakdownDto,
  AnalyticsOverviewDto,
  AnalyticsPageViewItemDto,
  AnalyticsPaginatedResult,
  AnalyticsSourceBreakdownItem,
  AnalyticsTopPageItem,
  AnalyticsTopProductItem,
  AnalyticsVisitorSummaryDto,
} from '@/types/analytics';

export interface AnalyticsQueryParams {
  preset: AnalyticsDatePreset;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

function buildAnalyticsQueryString(params: AnalyticsQueryParams): string {
  const qs = new URLSearchParams();
  qs.set('preset', params.preset);
  if (params.preset === 'custom' && params.startDate && params.endDate) {
    qs.set('startDate', params.startDate);
    qs.set('endDate', params.endDate);
  }
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  return qs.toString();
}

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVisitorAnalyticsOverview: builder.query<
      AnalyticsOverviewDto,
      AnalyticsQueryParams
    >({
      query: (params) =>
        `/admin/analytics/overview?${buildAnalyticsQueryString(params)}`,
      providesTags: ['Analytics'],
    }),

    getVisitorAnalyticsVisitors: builder.query<
      AnalyticsPaginatedResult<AnalyticsVisitorSummaryDto>,
      AnalyticsQueryParams
    >({
      query: (params) =>
        `/admin/analytics/visitors?${buildAnalyticsQueryString(params)}`,
      providesTags: ['Analytics'],
    }),

    getVisitorAnalyticsPageViews: builder.query<
      AnalyticsPaginatedResult<AnalyticsPageViewItemDto>,
      AnalyticsQueryParams
    >({
      query: (params) =>
        `/admin/analytics/page-views?${buildAnalyticsQueryString(params)}`,
      providesTags: ['Analytics'],
    }),

    getVisitorAnalyticsSources: builder.query<
      AnalyticsSourceBreakdownItem[],
      AnalyticsQueryParams
    >({
      query: (params) =>
        `/admin/analytics/sources?${buildAnalyticsQueryString(params)}`,
      providesTags: ['Analytics'],
    }),

    getVisitorAnalyticsDevices: builder.query<
      AnalyticsDeviceBreakdownDto,
      AnalyticsQueryParams
    >({
      query: (params) =>
        `/admin/analytics/devices?${buildAnalyticsQueryString(params)}`,
      providesTags: ['Analytics'],
    }),

    getVisitorAnalyticsTopPages: builder.query<
      AnalyticsTopPageItem[],
      AnalyticsQueryParams
    >({
      query: (params) =>
        `/admin/analytics/top-pages?${buildAnalyticsQueryString(params)}`,
      providesTags: ['Analytics'],
    }),

    getVisitorAnalyticsTopProducts: builder.query<
      AnalyticsTopProductItem[],
      AnalyticsQueryParams
    >({
      query: (params) =>
        `/admin/analytics/top-products?${buildAnalyticsQueryString(params)}`,
      providesTags: ['Analytics'],
    }),

    cleanupAnalyticsData: builder.mutation<
      AnalyticsCleanupResultDto,
      { retentionDays: number }
    >({
      query: (body) => ({
        url: '/admin/analytics/cleanup',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Analytics'],
    }),
  }),
});

export const {
  useGetVisitorAnalyticsOverviewQuery,
  useGetVisitorAnalyticsVisitorsQuery,
  useGetVisitorAnalyticsPageViewsQuery,
  useGetVisitorAnalyticsSourcesQuery,
  useGetVisitorAnalyticsDevicesQuery,
  useGetVisitorAnalyticsTopPagesQuery,
  useGetVisitorAnalyticsTopProductsQuery,
  useCleanupAnalyticsDataMutation,
} = analyticsApi;
