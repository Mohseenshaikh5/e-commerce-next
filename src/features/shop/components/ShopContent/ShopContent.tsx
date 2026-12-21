'use client';

import * as React from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
  LinearProgress,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import {
  Breadcrumbs,
  EmptyState,
  PageContainer,
  ProductGridSkeleton,
  QueryErrorState,
} from '@/components/common';
import { FilterSidebar } from '../FilterSidebar';
import { FilterDrawer } from '../FilterDrawer';
import { ActiveFilterChips } from '../ActiveFilterChips';
import { SortSelect } from '../SortSelect';
import { ProductGrid } from '@/features/product/components/ProductGrid';
import { ShopContentProps } from './ShopContent.types';
import { useShopContent } from './useShopContent';
import {
  headerSectionStyles,
  pageTitleStyles,
  pageDescriptionStyles,
  filterBarRowStyles,
  leftControlsStyles,
  mobileFilterButtonStyles,
  stickySidebarStyles,
  paginationBoxStyles,
  loadMoreButtonStyles,
  emptyStateBoxStyles,
} from './ShopContent.styles';

export function ShopContent({
  initialCategory,
  categoryTitle = 'All Products',
  categoryDescription = 'Clean, skin-first makeup and high-performance skincare formulated to bring out your natural glow.',
}: ShopContentProps) {
  const {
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
  } = useShopContent(initialCategory, categoryTitle);

  return (
    <PageContainer>
      {/* Breadcrumbs */}
      <Breadcrumbs items={breadcrumbItems} />

      {/* Header section */}
      <Box sx={headerSectionStyles}>
        <Typography variant="h2" component="h1" sx={pageTitleStyles}>
          {categoryTitle}
        </Typography>

        <Typography variant="body1" sx={pageDescriptionStyles}>
          {categoryDescription}
        </Typography>
      </Box>

      {/* Filter Chips Bar & Sort Row */}
      <Box sx={filterBarRowStyles}>
        <Box sx={leftControlsStyles}>
          {isMobile && (
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<FilterListIcon />}
              onClick={() => setMobileFilterOpen(true)}
              sx={mobileFilterButtonStyles}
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
            <Box sx={stickySidebarStyles}>
              <FilterSidebar />
            </Box>
          </Grid>
        )}

        {/* Products Grid */}
        <Grid item xs={12} md={8.8} lg={9.2}>
          {isFetching && !isLoading && (
            <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Updating catalog" />
          )}

          {isLoading ? (
            <ProductGridSkeleton count={6} columns={{ xs: 6, sm: 6, md: 4, lg: 4 }} />
          ) : isError ? (
            <QueryErrorState
              title="Unable to load products"
              message="We couldn't fetch the catalog right now. Please check your connection and try again."
              onRetry={refetch}
            />
          ) : visibleProducts.length > 0 ? (
            <>
              <ProductGrid
                products={visibleProducts}
                columns={{ xs: 6, sm: 6, md: 4, lg: 4 }}
              />

              {/* Pagination / Load more */}
              <Box sx={paginationBoxStyles}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Showing {visibleProducts.length} of {totalCount} products
                </Typography>

                {hasMore && (
                  <Button
                    onClick={handleLoadMore}
                    variant="outlined"
                    color="secondary"
                    sx={loadMoreButtonStyles}
                  >
                    Load more
                  </Button>
                )}
              </Box>
            </>
          ) : (
            <Box sx={emptyStateBoxStyles}>
              <EmptyState
                title="No matching products found"
                description="Try clearing a few filters or searching with another keyword."
                actionText="Browse all products"
                actionHref="/shop"
              />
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

