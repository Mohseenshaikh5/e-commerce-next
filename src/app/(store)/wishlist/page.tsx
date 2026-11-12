'use client';

import * as React from 'react';
import { Box, Typography, Grid, Button } from '@mui/material';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ProductCard } from '@/components/product/ProductCard';
import { EmptyState } from '@/components/common/EmptyState';
import { useAppSelector } from '@/store/hooks';
import { selectWishlistItems } from '@/features/wishlist/wishlistSlice';

export default function WishlistPage() {
  const [mounted, setMounted] = React.useState(false);
  const wishlistItems = useAppSelector(selectWishlistItems);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: { xs: '2rem', sm: '2.5rem' },
            fontWeight: 500,
            mb: 1,
          }}
        >
          My Wishlist
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Your curated collection of favorite beauty products.
        </Typography>
      </Box>

      {!mounted ? (
        <Box sx={{ minHeight: 300 }} />
      ) : wishlistItems.length > 0 ? (
        <Grid container spacing={{ xs: 2.5, sm: 3, md: 3.5 }}>
          {wishlistItems.map((product) => (
            <Grid item key={product.id} xs={12} sm={6} md={4} lg={3}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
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
}

