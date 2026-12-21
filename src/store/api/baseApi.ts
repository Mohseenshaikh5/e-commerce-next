import {
  BaseQueryFn,
  createApi,
  FetchArgs,
  fetchBaseQuery,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';

const rawBaseQuery = fetchBaseQuery({
  baseUrl: '/api/v1',
  credentials: 'include',
});

const unwrappedBaseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (
    result.data &&
    typeof result.data === 'object' &&
    'success' in result.data &&
    'data' in result.data
  ) {
    return {
      ...result,
      data: (result.data as { data: unknown }).data,
    };
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: unwrappedBaseQuery,
  tagTypes: [
    'Product',
    'Order',
    'Coupon',
    'Review',
    'Category',
    'Settings',
    'Analytics',
    'Customer',
    'Auth',
    'Banner',
  ],
  endpoints: () => ({}),
});
