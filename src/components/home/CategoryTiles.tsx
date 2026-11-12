'use client';

import * as React from 'react';
import { Box, Grid, Typography, Card } from '@mui/material';
import Link from 'next/link';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { SectionHeader } from '@/components/common/SectionHeader';

const categories = [
  {
    name: 'Skincare',
    slug: 'skincare',
    tintBg: '#F3E1DC',
    illustrationType: 'serum',
  },
  {
    name: 'Makeup',
    slug: 'makeup',
    tintBg: '#F0DDE0',
    illustrationType: 'lipstick',
  },
  {
    name: 'Sun care',
    slug: 'sun-care',
    tintBg: '#EFE3D2',
    illustrationType: 'sunscreen',
  },
  {
    name: 'Body care',
    slug: 'body-care',
    tintBg: '#E5E7DC',
    illustrationType: 'cream',
  },
  {
    name: 'Hair care',
    slug: 'hair-care',
    tintBg: '#EAD9CF',
    illustrationType: 'haircare',
  },
  {
    name: 'Fragrance',
    slug: 'fragrance',
    tintBg: '#F3E1DC',
    illustrationType: 'perfume',
  },
];

export const CategoryTiles = React.memo(function CategoryTiles() {
  return (
    <Box sx={{ my: { xs: 5, md: 8 } }}>
      <SectionHeader
        title="Shop by category"
        actionText="View all"
        actionHref="/shop"
      />

      <Grid container spacing={{ xs: 2, sm: 2.5, md: 3 }}>
        {categories.map((cat) => (
          <Grid item xs={6} sm={4} md={2} key={cat.slug}>
            <Card
              component={Link}
              href={`/shop/${cat.slug}`}
              prefetch={true}
              sx={{
                borderRadius: '24px',
                backgroundColor: cat.tintBg,
                border: 'none',
                height: { xs: 180, sm: 210 },
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'space-between',
                p: { xs: 2, sm: 2.5 },
                textDecoration: 'none',
                color: 'inherit',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 10px 24px rgba(42, 30, 30, 0.08)',
                },
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontFamily: 'var(--font-fraunces), serif',
                  fontSize: { xs: '1.0625rem', sm: '1.25rem' },
                  fontWeight: 500,
                  color: 'text.primary',
                  textAlign: 'center',
                }}
              >
                {cat.name}
              </Typography>

              <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
                <ProductIllustration
                  type={cat.illustrationType}
                  size={90}
                />
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
});

