import { baseApi } from './baseApi';
import { User } from '@/types/user';

export interface SalesDayPoint {
  day: string;
  revenue: number;
  label: string;
}

export interface AdminLowStockItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  subtitle: string;
  leftCount: number;
}

export interface AdminAnalyticsResponse {
  period: string;
  totalProducts: number;
  totalCustomers: number;
  ordersCount: number;
  revenue: number;
  pendingShipments: number;
  lowStockCount: number;
  totalRevenue7d: number;
  averageOrderValue: number;
  salesLast7Days: SalesDayPoint[];
  lowStockItems: AdminLowStockItem[];
}

export interface AdminCustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  orders: number;
  totalSpent: number;
  location: string;
}

export interface StoreSettingsResponse {
  id: string;
  name: string;
  tagline: string;
  currency: string;
  currencySymbol: string;
  codEnabled: boolean;
  freeShippingThreshold: number;
  standardShippingFee: number;
  announcementBarText: string;
  heroHeading: string;
  welcomeOfferPercent: number;
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminAnalytics: builder.query<AdminAnalyticsResponse, string | void>({
      query: (period = 'All time') =>
        `/admin/analytics?period=${encodeURIComponent(period || 'All time')}`,
      providesTags: ['Analytics', 'Order', 'Product'],
    }),

    getAdminCustomers: builder.query<AdminCustomerItem[], void>({
      query: () => '/admin/customers',
      providesTags: ['Customer', 'Order'],
    }),

    getStoreSettings: builder.query<StoreSettingsResponse, void>({
      query: () => '/settings',
      providesTags: ['Settings'],
    }),

    updateStoreSettings: builder.mutation<
      StoreSettingsResponse,
      Partial<Omit<StoreSettingsResponse, 'id' | 'currency' | 'currencySymbol'>>
    >({
      query: (body) => ({
        url: '/settings',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Settings'],
    }),

    loginUser: builder.mutation<
      User,
      { email: string; password: string; portal?: 'customer' | 'admin' }
    >({
      query: (body) => ({
        url: '/auth/login',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Auth'],
    }),

    registerUser: builder.mutation<
      User,
      {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        password: string;
        confirmPassword: string;
        acceptTerms: boolean;
      }
    >({
      query: (body) => ({
        url: '/auth/register',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Auth'],
    }),

    logoutUser: builder.mutation<
      { loggedOut: boolean },
      'customer' | 'admin' | void
    >({
      query: (portal) => ({
        url: portal ? `/auth/logout?portal=${portal}` : '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: (_result, _error, portal) =>
        portal ? [{ type: 'Auth', id: portal }] : ['Auth'],
    }),

    getCurrentUser: builder.query<User | null, 'customer' | 'admin' | void>({
      query: (portal) =>
        portal ? `/auth/me?portal=${portal}` : '/auth/me?portal=customer',
      providesTags: (_result, _error, portal) => [
        { type: 'Auth', id: portal || 'customer' },
      ],
    }),
  }),
});

export const {
  useGetAdminAnalyticsQuery,
  useGetAdminCustomersQuery,
  useGetStoreSettingsQuery,
  useUpdateStoreSettingsMutation,
  useLoginUserMutation,
  useRegisterUserMutation,
  useLogoutUserMutation,
  useGetCurrentUserQuery,
} = adminApi;
