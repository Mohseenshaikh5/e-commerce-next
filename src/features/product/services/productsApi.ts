import { baseApi } from '@/store/api/baseApi';
import { Product, ProductFilters, Category } from '@/types/product';

export const productsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProducts: builder.query<
      { items: Product[]; total: number; hasMore: boolean },
      ProductFilters | void
    >({
      query: (filters) => {
        const params = new URLSearchParams();
        if (filters) {
          if (filters.category && filters.category.length > 0) {
            params.set('category', filters.category.join(','));
          }
          if (filters.concerns && filters.concerns.length > 0) {
            params.set('concerns', filters.concerns.join(','));
          }
          if (filters.skinTypes && filters.skinTypes.length > 0) {
            params.set('skinTypes', filters.skinTypes.join(','));
          }
          if (filters.minPrice !== undefined && filters.minPrice !== null) {
            params.set('minPrice', filters.minPrice.toString());
          }
          if (filters.maxPrice !== undefined && filters.maxPrice !== null) {
            params.set('maxPrice', filters.maxPrice.toString());
          }
          if (filters.rating) {
            params.set('rating', filters.rating.toString());
          }
          if (filters.inStockOnly) {
            params.set('inStockOnly', 'true');
          }
          if (filters.onOfferOnly) {
            params.set('onOfferOnly', 'true');
          }
          if (filters.search) {
            params.set('search', filters.search);
          }
          if (filters.sort) {
            params.set('sort', filters.sort);
          }
          if (filters.includeInactive) {
            params.set('includeInactive', 'true');
          }
          if (filters.status) {
            params.set('status', filters.status);
          }
          if (filters.page !== undefined) {
            params.set('page', filters.page.toString());
          }
          if (filters.limit !== undefined) {
            params.set('limit', filters.limit.toString());
          }
        }
        return `/products?${params.toString()}`;
      },
      providesTags: (result) =>
        result
          ? [
              ...result.items.map(({ id }) => ({ type: 'Product' as const, id })),
              { type: 'Product', id: 'LIST' },
            ]
          : [{ type: 'Product', id: 'LIST' }],
    }),

    getProductBySlug: builder.query<Product, string>({
      query: (slug) => `/products/${slug}`,
      providesTags: (result, error, slug) => [{ type: 'Product', id: slug }],
    }),

    getCategories: builder.query<Category[], void>({
      query: () => '/categories',
      providesTags: ['Category'],
    }),

    addProduct: builder.mutation<Product, Partial<Product> & Record<string, unknown>>({
      query: (body) => ({
        url: '/products',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Product', id: 'LIST' }],
    }),

    updateProduct: builder.mutation<
      Product,
      { slug: string; data: Partial<Product> & Record<string, unknown> }
    >({
      query: ({ slug, data }) => ({
        url: `/products/${encodeURIComponent(slug)}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (_result, _error, { slug }) => [
        { type: 'Product', id: slug },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    deleteProduct: builder.mutation<{ deleted: boolean; slug: string }, string>({
      query: (slugOrId) => ({
        url: `/products/${encodeURIComponent(slugOrId)}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_result, _error, slugOrId) => [
        { type: 'Product', id: slugOrId },
        { type: 'Product', id: 'LIST' },
      ],
    }),

    updateProductStock: builder.mutation<
      Product,
      { id: string; stockCount: number }
    >({
      query: ({ id, stockCount }) => ({
        url: `/products/${id}/stock`,
        method: 'PATCH',
        body: { stockCount },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Product', id },
        { type: 'Product', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetProductsQuery,
  useGetProductBySlugQuery,
  useGetCategoriesQuery,
  useAddProductMutation,
  useUpdateProductMutation,
  useDeleteProductMutation,
  useUpdateProductStockMutation,
} = productsApi;

