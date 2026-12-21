import { baseApi } from '@/store/api/baseApi';
import type { BannerFormPayload, HeroBanner } from '@/types/banner';

export interface UploadResponse {
  url: string;
  urls: string[];
}

export const bannersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getActiveBanners: builder.query<HeroBanner[], void>({
      query: () => '/banners',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Banner' as const, id })),
              { type: 'Banner', id: 'ACTIVE_LIST' },
            ]
          : [{ type: 'Banner', id: 'ACTIVE_LIST' }],
    }),

    getAllBanners: builder.query<HeroBanner[], void>({
      query: () => '/banners?all=true',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Banner' as const, id })),
              { type: 'Banner', id: 'ADMIN_LIST' },
            ]
          : [{ type: 'Banner', id: 'ADMIN_LIST' }],
    }),

    createBanner: builder.mutation<HeroBanner, BannerFormPayload>({
      query: (body) => ({
        url: '/banners',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        { type: 'Banner', id: 'ACTIVE_LIST' },
        { type: 'Banner', id: 'ADMIN_LIST' },
      ],
    }),

    updateBanner: builder.mutation<
      HeroBanner,
      { id: string; data: Partial<BannerFormPayload> }
    >({
      query: ({ id, data }) => ({
        url: `/banners/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Banner', id },
        { type: 'Banner', id: 'ACTIVE_LIST' },
        { type: 'Banner', id: 'ADMIN_LIST' },
      ],
    }),

    deleteBanner: builder.mutation<{ deleted: boolean; id: string }, string>({
      query: (id) => ({
        url: `/banners/${encodeURIComponent(id)}`,
        method: 'DELETE',
      }),
      invalidatesTags: [
        { type: 'Banner', id: 'ACTIVE_LIST' },
        { type: 'Banner', id: 'ADMIN_LIST' },
      ],
    }),

    uploadImages: builder.mutation<UploadResponse, FormData>({
      query: (formData) => ({
        url: '/upload',
        method: 'POST',
        body: formData,
      }),
    }),
  }),
});

export const {
  useGetActiveBannersQuery,
  useGetAllBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  useUploadImagesMutation,
} = bannersApi;
