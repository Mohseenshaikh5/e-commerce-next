'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Button,
  FormGroup,
  FormControlLabel,
  Checkbox,
  TextField,
  Divider,
} from '@mui/material';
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
  resetFilters,
} from '@/features/filters/filtersSlice';
import { siteConfig } from '@/config/site';

const categories = [
  'Serums',
  'Moisturisers',
  'Cleansers',
  'Sunscreen',
  'Lip and face makeup',
];

export function FilterSidebar() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector(selectFilters);

  const [minPrice, setMinPrice] = React.useState(filters.minPrice?.toString() || '');
  const [maxPrice, setMaxPrice] = React.useState(filters.maxPrice?.toString() || '');

  const handlePriceApply = () => {
    dispatch(
      setPriceRange({
        min: minPrice ? Number(minPrice) : null,
        max: maxPrice ? Number(maxPrice) : null,
      })
    );
  };

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2.5,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
            fontSize: '1.25rem',
          }}
        >
          Filters
        </Typography>

        <Button
          onClick={() => {
            dispatch(resetFilters());
            setMinPrice('');
            setMaxPrice('');
          }}
          sx={{
            p: 0,
            minHeight: 'auto',
            fontSize: '0.8125rem',
            color: 'primary.main',
            fontWeight: 500,
            textDecoration: 'underline',
            '&:hover': { backgroundColor: 'transparent' },
          }}
        >
          Clear all
        </Button>
      </Box>

      {/* CATEGORY */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'text.secondary',
            display: 'block',
            mb: 1.5,
          }}
        >
          CATEGORY
        </Typography>
        <FormGroup>
          {categories.map((cat) => (
            <FormControlLabel
              key={cat}
              control={
                <Checkbox
                  checked={filters.categories.includes(cat)}
                  onChange={() => dispatch(toggleCategory(cat))}
                  size="small"
                />
              }
              label={
                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                  {cat}
                </Typography>
              }
              sx={{ mb: 0.5 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* SKIN CONCERN */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'text.secondary',
            display: 'block',
            mb: 1.5,
          }}
        >
          SKIN CONCERN
        </Typography>
        <FormGroup>
          {siteConfig.concerns.map((concern) => (
            <FormControlLabel
              key={concern}
              control={
                <Checkbox
                  checked={filters.concerns.includes(concern)}
                  onChange={() => dispatch(toggleConcern(concern))}
                  size="small"
                />
              }
              label={
                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                  {concern}
                </Typography>
              }
              sx={{ mb: 0.5 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* SKIN TYPE */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'text.secondary',
            display: 'block',
            mb: 1.5,
          }}
        >
          SKIN TYPE
        </Typography>
        <FormGroup>
          {siteConfig.skinTypes.map((type) => (
            <FormControlLabel
              key={type}
              control={
                <Checkbox
                  checked={filters.skinTypes.includes(type)}
                  onChange={() => dispatch(toggleSkinType(type))}
                  size="small"
                />
              }
              label={
                <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                  {type}
                </Typography>
              }
              sx={{ mb: 0.5 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* PRICE (₹) */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'text.secondary',
            display: 'block',
            mb: 1.5,
          }}
        >
          PRICE (₹)
        </Typography>
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <TextField
            placeholder="Min"
            size="small"
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onBlur={handlePriceApply}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                backgroundColor: '#FFFFFF',
              },
            }}
          />
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            –
          </Typography>
          <TextField
            placeholder="Max"
            size="small"
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onBlur={handlePriceApply}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '12px',
                backgroundColor: '#FFFFFF',
              },
            }}
          />
        </Box>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* MORE */}
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            letterSpacing: '0.08em',
            color: 'text.secondary',
            display: 'block',
            mb: 1.5,
          }}
        >
          MORE
        </Typography>
        <FormGroup>
          <FormControlLabel
            control={
              <Checkbox
                checked={filters.rating === 4}
                onChange={() => dispatch(setRating(filters.rating === 4 ? null : 4))}
                size="small"
              />
            }
            label={
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                4 stars and above
              </Typography>
            }
            sx={{ mb: 0.5 }}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={filters.inStockOnly}
                onChange={() => dispatch(toggleInStockOnly())}
                size="small"
              />
            }
            label={
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                In stock only
              </Typography>
            }
            sx={{ mb: 0.5 }}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={filters.onOfferOnly}
                onChange={() => dispatch(toggleOnOfferOnly())}
                size="small"
              />
            }
            label={
              <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
                On offer
              </Typography>
            }
            sx={{ mb: 0.5 }}
          />
        </FormGroup>
      </Box>
    </Box>
  );
}

