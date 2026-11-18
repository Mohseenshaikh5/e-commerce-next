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
} from '../../store/filtersSlice';
import { formatPrice } from '@/lib/format';
import { ActiveFilterChipsProps } from './ActiveFilterChips.types';
import {
  containerStyles,
  countStyles,
  filterChipStyles,
} from './ActiveFilterChips.styles';

export function ActiveFilterChips({ totalCount }: ActiveFilterChipsProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  return (
    <Box sx={containerStyles}>
      <Typography variant="body2" sx={countStyles}>
        {totalCount} products
      </Typography>

      {/* Categories */}
      {filters.categories.map((cat) => (
        <Chip
          key={cat}
          label={cat}
          onDelete={() => dispatch(toggleCategory(cat))}
          size="small"
          sx={filterChipStyles}
        />
      ))}

      {/* Concerns */}
      {filters.concerns.map((con) => (
        <Chip
          key={con}
          label={con}
          onDelete={() => dispatch(toggleConcern(con))}
          size="small"
          sx={filterChipStyles}
        />
      ))}

      {/* Skin types */}
      {filters.skinTypes.map((type) => (
        <Chip
          key={type}
          label={type}
          onDelete={() => dispatch(toggleSkinType(type))}
          size="small"
          sx={filterChipStyles}
        />
      ))}

      {/* Price */}
      {filters.maxPrice !== null && (
        <Chip
          label={`Under ${formatPrice(filters.maxPrice)}`}
          onDelete={() => dispatch(setPriceRange({ min: filters.minPrice, max: null }))}
          size="small"
          sx={filterChipStyles}
        />
      )}

      {/* Rating */}
      {filters.rating !== null && (
        <Chip
          label={`${filters.rating}★ & above`}
          onDelete={() => dispatch(setRating(null))}
          size="small"
          sx={filterChipStyles}
        />
      )}

      {/* In stock */}
      {filters.inStockOnly && (
        <Chip
          label="In stock only"
          onDelete={() => dispatch(toggleInStockOnly())}
          size="small"
          sx={filterChipStyles}
        />
      )}

      {/* On offer */}
      {filters.onOfferOnly && (
        <Chip
          label="On offer"
          onDelete={() => dispatch(toggleOnOfferOnly())}
          size="small"
          sx={filterChipStyles}
        />
      )}
    </Box>
  );
}

