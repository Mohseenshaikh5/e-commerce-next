'use client';

import * as React from 'react';
import { Box, Typography, Select, MenuItem, FormControl } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectFilters, setSort } from '../../store/filtersSlice';
import { SORT_OPTIONS } from '../../constants/filterOptions';
import { SortOption } from '@/types/product';
import { SortSelectProps } from './SortSelect.types';
import {
  containerStyles,
  labelStyles,
  selectStyles,
} from './SortSelect.styles';

export function SortSelect(_props: SortSelectProps) {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  return (
    <Box sx={containerStyles}>
      <Typography variant="body2" sx={labelStyles}>
        Sort by
      </Typography>

      <FormControl size="small">
        <Select
          value={filters.sort || 'popularity'}
          onChange={(e) => dispatch(setSort(e.target.value as SortOption))}
          sx={selectStyles}
        >
          {SORT_OPTIONS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}

