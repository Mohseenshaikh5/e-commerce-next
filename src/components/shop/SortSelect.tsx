'use client';

import * as React from 'react';
import { Box, Typography, Select, MenuItem, FormControl } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectFilters, setSort } from '@/features/filters/filtersSlice';
import { SortOption } from '@/types/product';

export function SortSelect() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          whiteSpace: 'nowrap',
          display: { xs: 'none', sm: 'block' },
        }}
      >
        Sort by
      </Typography>

      <FormControl size="small">
        <Select
          value={filters.sort || 'popularity'}
          onChange={(e) => dispatch(setSort(e.target.value as SortOption))}
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            fontSize: '0.875rem',
            minWidth: 150,
            '& .MuiSelect-select': {
              py: 0.85,
              px: 2,
            },
          }}
        >
          <MenuItem value="popularity">Popularity</MenuItem>
          <MenuItem value="price-asc">Price: Low to High</MenuItem>
          <MenuItem value="price-desc">Price: High to Low</MenuItem>
          <MenuItem value="rating">Customer Rating</MenuItem>
          <MenuItem value="newest">Newest</MenuItem>
        </Select>
      </FormControl>
    </Box>
  );
}

