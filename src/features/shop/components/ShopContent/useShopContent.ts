'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import { useMediaQuery, useTheme } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectFilters,
  setFiltersFromParams,
  FiltersState,
} from '../../store/filtersSlice';
import { useGetProductsQuery } from '@/features/product/services/productsApi';

export function useShopContent(
  initialCategory?: string,
  categoryTitle = 'All Products'
) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);
  const [displayCount, setDisplayCount] = React.useState(9);

  const filters = useAppSelector(selectFilters);

  // Sync initial query params into Redux filters without redundant dispatches
  React.useEffect(() => {
    const cat = searchParams.get('category') || initialCategory;
    const concern = searchParams.get('concerns');
    const search = searchParams.get('search');
    const onOffer = searchParams.get('sale') === 'true';

    const updates: Partial<FiltersState> = {};
    let hasDiff = false;

    if (cat && (!filters.categories.includes(cat) || filters.categories.length !== 1)) {
      updates.categories = [cat];
      hasDiff = true;
    }
    if (concern && (!filters.concerns.includes(concern) || filters.concerns.length !== 1)) {
      updates.concerns = [concern];
      hasDiff = true;
    }
    if (search !== null && search !== filters.search) {
      updates.search = search;
      hasDiff = true;
    }
    if (onOffer !== Boolean(filters.onOfferOnly)) {
      updates.onOfferOnly = onOffer;
      hasDiff = true;
    }

    if (hasDiff) {
      dispatch(setFiltersFromParams(updates));
    }
  }, [searchParams, initialCategory, dispatch, filters.categories, filters.concerns, filters.search, filters.onOfferOnly]);

  // Query products with active filters
  const { data, isLoading, isFetching, isError, refetch } = useGetProductsQuery({
    category: filters.categories,
    concerns: filters.concerns,
    skinTypes: filters.skinTypes,
    minPrice: filters.minPrice ?? undefined,
    maxPrice: filters.maxPrice ?? undefined,
    rating: filters.rating ?? undefined,
    inStockOnly: filters.inStockOnly,
    onOfferOnly: filters.onOfferOnly,
    search: filters.search,
    sort: filters.sort,
  });

  const allProducts = React.useMemo(() => data?.items || [], [data?.items]);
  const visibleProducts = React.useMemo(
    () => allProducts.slice(0, displayCount),
    [allProducts, displayCount]
  );
  const totalCount = allProducts.length;
  const hasMore = displayCount < totalCount;

  const handleLoadMore = () => {
    setDisplayCount((prev) => prev + 6);
  };

  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Shop', href: '/shop' },
      ...(initialCategory ? [{ label: categoryTitle }] : []),
    ],
    [initialCategory, categoryTitle]
  );

  return {
    isMobile,
    mobileFilterOpen,
    setMobileFilterOpen,
    visibleProducts,
    totalCount,
    hasMore,
    handleLoadMore,
    breadcrumbItems,
    isLoading,
    isFetching,
    isError,
    refetch,
  };
}

