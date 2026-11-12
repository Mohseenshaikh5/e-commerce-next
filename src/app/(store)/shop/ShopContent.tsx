'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Box,
  Grid,
  Typography,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { FilterSidebar } from '@/components/shop/FilterSidebar';
import { FilterDrawer } from '@/components/shop/FilterDrawer';
import { ActiveFilterChips } from '@/components/shop/ActiveFilterChips';
import { SortSelect } from '@/components/shop/SortSelect';
import { ProductGrid } from '@/components/product/ProductGrid';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectFilters,
  setFiltersFromParams,
} from '@/features/filters/filtersSlice';

interface ShopContentProps {
  initialCategory?: string;
  categoryTitle?: string;
  categoryDescription?: string;
}

export function ShopContent({
  initialCategory,
  categoryTitle = 'All Products',
  categoryDescription = 'Clean, skin-first makeup and high-performance skincare formulated to bring out your natural glow.',
}: ShopContentProps) {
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

    const updates: any = {};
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
  const { data, isLoading } = useGetProductsQuery({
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
  const visibleProducts = React.useMemo(() => allProducts.slice(0, displayCount), [allProducts, displayCount]);
  const totalCount = allProducts.length;
  const hasMore = displayCount < totalCount;

  // Dynamic breadcrumb
  const breadcrumbItems = React.useMemo(
    () => [
      { label: 'Shop', href: '/shop' },
      ...(initialCategory ? [{ label: categoryTitle }] : []),
    ],
    [initialCategory, categoryTitle]
  );

  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs items={breadcrumbItems} />

      {/* Header section */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h2"
          component="h1"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: { xs: '2rem', sm: '2.75rem' },
            fontWeight: 500,
            mb: 1.5,
          }}
        >
          {categoryTitle}
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: 'text.secondary',
            maxWidth: 640,
            fontSize: { xs: '0.9375rem', sm: '1.0625rem' },
          }}
        >
          {categoryDescription}
        </Typography>
      </Box>

      {/* Filter Chips Bar & Sort Row */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 4,
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, width: '100%' }}>
          {isMobile && (
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<FilterListIcon />}
              onClick={() => setMobileFilterOpen(true)}
              sx={{
                borderRadius: '999px',
                minWidth: 100,
                borderColor: 'divider',
              }}
            >
              Filters
            </Button>
          )}

          <ActiveFilterChips totalCount={totalCount} />
        </Box>

        <SortSelect />
      </Box>

      {/* Main Grid with Sidebar on Desktop */}
      <Grid container spacing={{ xs: 3, md: 4 }}>
        {/* Desktop Filter Sidebar */}
        {!isMobile && (
          <Grid item md={3.2} lg={2.8}>
            <Box sx={{ position: 'sticky', top: 96 }}>
              <FilterSidebar />
            </Box>
          </Grid>
        )}

        {/* Products Grid */}
        <Grid item xs={12} md={8.8} lg={9.2}>
          {visibleProducts.length > 0 ? (
            <>
              <ProductGrid
                products={visibleProducts}
                columns={{ xs: 12, sm: 6, md: 6, lg: 4 }}
              />

              {/* Pagination / Load more (MVP Page 5) */}
              <Box
                sx={{
                  mt: 7,
                  mb: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Showing {visibleProducts.length} of {totalCount} products
                </Typography>

                {hasMore && (
                  <Button
                    onClick={() => setDisplayCount((prev) => prev + 6)}
                    variant="outlined"
                    color="secondary"
                    sx={{
                      borderRadius: '999px',
                      px: 5,
                      py: 1.25,
                      fontWeight: 600,
                      borderColor: 'text.primary',
                      '&:hover': {
                        backgroundColor: 'blushSurface',
                      },
                    }}
                  >
                    Load more
                  </Button>
                )}
              </Box>
            </>
          ) : (
            <Box
              sx={{
                py: 10,
                textAlign: 'center',
                backgroundColor: 'background.paper',
                borderRadius: 4,
                border: '1px dashed',
                borderColor: 'divider',
              }}
            >
              <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                No matching products found
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                Try adjusting your filters or search keywords.
              </Typography>
            </Box>
          )}
        </Grid>
      </Grid>

      {/* Mobile Filter Drawer */}
      <FilterDrawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
      />
    </PageContainer>
  );
}
