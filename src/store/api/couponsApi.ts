import { baseApi } from './baseApi';
import { Coupon } from '@/types/user';

export const couponsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCoupons: builder.query<Coupon[], void>({
      query: () => '/coupons',
      providesTags: ['Coupon'],
    }),

    validateCoupon: builder.mutation<
      { valid: boolean; coupon?: Coupon; message: string },
      { code: string; orderAmount: number }
    >({
      query: (body) => ({
        url: '/coupons/validate',
        method: 'POST',
        body,
      }),
    }),

    createCoupon: builder.mutation<Coupon, Partial<Coupon>>({
      query: (body) => ({
        url: '/coupons',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Coupon'],
    }),
  }),
});

export const {
  useGetCouponsQuery,
  useValidateCouponMutation,
  useCreateCouponMutation,
} = couponsApi;

