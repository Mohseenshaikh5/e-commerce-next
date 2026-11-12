'use client';

import * as React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectFilters,
  toggleCategory,
  toggleConcern,
  toggleSkinType,
  setPriceRange,
  setRating,
  toggleInStockOnly,
  toggleOnOfferOnly,
} from '@/features/filters/filtersSlice';
import { formatPrice } from '@/lib/format';

interface ActiveFilterChipsProps {
  totalCount: number;
}

export function ActiveFilterChips({ totalCount }: ActiveFilterChipsProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1.5,
      }}
    >
      <Typography variant="body2" sx={{ fontWeight: 600, color: 'text.primary', mr: 0.5 }}>
        {totalCount} products
      </Typography>

      {/* Categories */}
      {filters.categories.map((cat) => (
        <Chip
          key={cat}
          label={cat}
          onDelete={() => dispatch(toggleCategory(cat))}
          size="small"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 500,
          }}
        />
      ))}

      {/* Concerns */}
      {filters.concerns.map((con) => (
        <Chip
          key={con}
          label={con}
          onDelete={() => dispatch(toggleConcern(con))}
          size="small"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 500,
          }}
        />
      ))}

      {/* Skin types */}
      {filters.skinTypes.map((type) => (
        <Chip
          key={type}
          label={type}
          onDelete={() => dispatch(toggleSkinType(type))}
          size="small"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 500,
          }}
        />
      ))}

      {/* Price */}
      {filters.maxPrice !== null && (
        <Chip
          label={`Under ${formatPrice(filters.maxPrice)}`}
          onDelete={() => dispatch(setPriceRange({ min: filters.minPrice, max: null }))}
          size="small"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 500,
          }}
        />
      )}

      {/* Rating */}
      {filters.rating !== null && (
        <Chip
          label={`${filters.rating}★ & above`}
          onDelete={() => dispatch(setRating(null))}
          size="small"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 500,
          }}
        />
      )}

      {/* In stock */}
      {filters.inStockOnly && (
        <Chip
          label="In stock only"
          onDelete={() => dispatch(toggleInStockOnly())}
          size="small"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 500,
          }}
        />
      )}

      {/* On offer */}
      {filters.onOfferOnly && (
        <Chip
          label="On offer"
          onDelete={() => dispatch(toggleOnOfferOnly())}
          size="small"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            border: '1px solid',
            borderColor: 'divider',
            fontWeight: 500,
          }}
        />
      )}
    </Box>
  );
}

