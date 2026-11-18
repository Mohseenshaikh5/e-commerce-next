'use client';

import * as React from 'react';
import {
  Box,
  Grid,
  Typography,
  Button,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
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
          {visibleProducts.length > 0 ? (
            <>
              <ProductGrid
                products={visibleProducts}
                columns={{ xs: 12, sm: 6, md: 6, lg: 4 }}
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

