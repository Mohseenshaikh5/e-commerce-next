import { baseApi } from '@/store/api/baseApi';
import { Review } from '@/types/user';

export const reviewsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getReviews: builder.query<Review[], { productId?: string; status?: string } | void>({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.productId) queryParams.set('productId', params.productId);
        if (params?.status) queryParams.set('status', params.status);
        return `/reviews?${queryParams.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Review' as const, id })),
              { type: 'Review', id: 'LIST' },
            ]
          : [{ type: 'Review', id: 'LIST' }],
    }),

    submitReview: builder.mutation<Review, Partial<Review>>({
      query: (body) => ({
        url: '/reviews',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Review', id: 'LIST' }],
    }),

    moderateReview: builder.mutation<
      Review,
      { id: string; status: 'approved' | 'rejected' }
    >({
      query: ({ id, status }) => ({
        url: `/reviews/${id}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Review', id },
        { type: 'Review', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetReviewsQuery,
  useSubmitReviewMutation,
  useModerateReviewMutation,
} = reviewsApi;

