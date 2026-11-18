'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { EmptyState } from '@/components/common/EmptyState';
import { WishlistGrid } from '../WishlistGrid';
import { WishlistViewProps } from './WishlistView.types';
import { useWishlistView } from './useWishlistView';
import {
  headerBoxSx,
  titleSx,
  descriptionSx,
  placeholderSx,
} from './WishlistView.styles';

export const WishlistView = React.memo(function WishlistView({
  sx,
}: WishlistViewProps) {
  const { mounted, wishlistItems } = useWishlistView();

  return (
    <PageContainer sx={sx}>
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <Box sx={headerBoxSx}>
        <Typography variant="h3" component="h1" sx={titleSx}>
          My Wishlist
        </Typography>
        <Typography variant="body1" sx={descriptionSx}>
          Your curated collection of favorite beauty products.
        </Typography>
      </Box>

      {!mounted ? (
        <Box sx={placeholderSx} />
      ) : wishlistItems.length > 0 ? (
        <WishlistGrid items={wishlistItems} />
      ) : (
        <EmptyState
          title="Your wishlist is empty"
          description="Save items you love by tapping the heart icon on any product card."
          icon={<FavoriteBorderIcon sx={{ fontSize: 36 }} />}
          actionText="Discover bestsellers"
          actionHref="/shop"
        />
      )}
    </PageContainer>
  );
});

