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
import { siteConfig } from '@/config/site';
import { SHOP_CATEGORIES } from '../../constants/filterOptions';
import { FilterSidebarProps } from './FilterSidebar.types';
import { useFilterSidebar } from './useFilterSidebar';
import {
  containerStyles,
  headerRowStyles,
  headerTitleStyles,
  clearButtonStyles,
  sectionCaptionStyles,
  priceInputsRowStyles,
  priceInputSx,
  labelTypographySx,
} from './FilterSidebar.styles';

export function FilterSidebar(_props: FilterSidebarProps) {
  const {
    filters,
    minPrice,
    maxPrice,
    setMinPrice,
    setMaxPrice,
    handlePriceApply,
    handleClearAll,
    handleToggleCategory,
    handleToggleConcern,
    handleToggleSkinType,
    handleSetRating,
    handleToggleInStock,
    handleToggleOnOffer,
  } = useFilterSidebar();

  return (
    <Box sx={containerStyles}>
      {/* Header */}
      <Box sx={headerRowStyles}>
        <Typography variant="h6" sx={headerTitleStyles}>
          Filters
        </Typography>

        <Button onClick={handleClearAll} sx={clearButtonStyles}>
          Clear all
        </Button>
      </Box>

      {/* CATEGORY */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="caption" sx={sectionCaptionStyles}>
          CATEGORY
        </Typography>
        <FormGroup>
          {SHOP_CATEGORIES.map((cat) => (
            <FormControlLabel
              key={cat}
              control={
                <Checkbox
                  checked={filters.categories.includes(cat)}
                  onChange={() => handleToggleCategory(cat)}
                  size="small"
                />
              }
              label={<Typography variant="body2" sx={labelTypographySx}>{cat}</Typography>}
              sx={{ mb: 0.5 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* SKIN CONCERN */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="caption" sx={sectionCaptionStyles}>
          SKIN CONCERN
        </Typography>
        <FormGroup>
          {siteConfig.concerns.map((concern) => (
            <FormControlLabel
              key={concern}
              control={
                <Checkbox
                  checked={filters.concerns.includes(concern)}
                  onChange={() => handleToggleConcern(concern)}
                  size="small"
                />
              }
              label={<Typography variant="body2" sx={labelTypographySx}>{concern}</Typography>}
              sx={{ mb: 0.5 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* SKIN TYPE */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="caption" sx={sectionCaptionStyles}>
          SKIN TYPE
        </Typography>
        <FormGroup>
          {siteConfig.skinTypes.map((type) => (
            <FormControlLabel
              key={type}
              control={
                <Checkbox
                  checked={filters.skinTypes.includes(type)}
                  onChange={() => handleToggleSkinType(type)}
                  size="small"
                />
              }
              label={<Typography variant="body2" sx={labelTypographySx}>{type}</Typography>}
              sx={{ mb: 0.5 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* PRICE (₹) */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="caption" sx={sectionCaptionStyles}>
          PRICE (₹)
        </Typography>
        <Box sx={priceInputsRowStyles}>
          <TextField
            placeholder="Min"
            size="small"
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onBlur={handlePriceApply}
            sx={priceInputSx}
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
            sx={priceInputSx}
          />
        </Box>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* RATING */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="caption" sx={sectionCaptionStyles}>
          MINIMUM RATING
        </Typography>
        <FormGroup>
          {[4, 3, 2].map((r) => (
            <FormControlLabel
              key={r}
              control={
                <Checkbox
                  checked={filters.rating === r}
                  onChange={() => handleSetRating(filters.rating === r ? null : r)}
                  size="small"
                />
              }
              label={<Typography variant="body2" sx={labelTypographySx}>{r} stars & above</Typography>}
              sx={{ mb: 0.5 }}
            />
          ))}
        </FormGroup>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* AVAILABILITY & OFFERS */}
      <Box>
        <Typography variant="caption" sx={sectionCaptionStyles}>
          OTHER
        </Typography>
        <FormGroup>
          <FormControlLabel
            control={
              <Checkbox
                checked={filters.inStockOnly}
                onChange={handleToggleInStock}
                size="small"
              />
            }
            label={<Typography variant="body2" sx={labelTypographySx}>In stock only</Typography>}
            sx={{ mb: 0.5 }}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={filters.onOfferOnly}
                onChange={handleToggleOnOffer}
                size="small"
              />
            }
            label={<Typography variant="body2" sx={labelTypographySx}>Special offers & sale</Typography>}
            sx={{ mb: 0.5 }}
          />
        </FormGroup>
      </Box>
    </Box>
  );
}

