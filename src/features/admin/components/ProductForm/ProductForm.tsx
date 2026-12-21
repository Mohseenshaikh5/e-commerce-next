'use client';

import * as React from 'react';
import {
  Box,
  Grid,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CircularProgress,
  Typography,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { ProductImageUploader } from '../ProductImageUploader';
import { ProductFormProps } from './ProductForm.types';
import {
  categories,
  illustrationTypes,
  tintOptions,
} from './ProductForm.constants';
import { useProductForm } from './useProductForm';
import {
  productFormCardSx,
  formActionsSx,
  submitBtnSx,
} from './ProductForm.styles';

export const ProductForm = React.memo(function ProductForm({
  mode = 'create',
  initialProduct,
  onSuccess,
  sx,
}: ProductFormProps) {
  const {
    control,
    handleSubmit,
    errors,
    onSubmit,
    isLoading,
    imageAssets,
    persistedPublicIds,
    handleGenerateSlug,
    handleImageAssetsChange,
    handleCancel,
  } = useProductForm(onSuccess, mode, initialProduct);

  return (
    <Card sx={[productFormCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Grid container spacing={2.5}>
          {/* Product Name */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Product Name *"
                  error={!!errors.name}
                  helperText={errors.name?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Slug */}
          <Grid item xs={12} sm={6}>
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <Controller
                name="slug"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="URL Slug (auto-generated if blank)"
                    placeholder="velvet-matte-lipstick"
                    error={!!errors.slug}
                    helperText={errors.slug?.message}
                    fullWidth
                  />
                )}
              />
              <Button
                type="button"
                variant="outlined"
                color="secondary"
                onClick={handleGenerateSlug}
                sx={{ minHeight: 54, flexShrink: 0 }}
              >
                Auto
              </Button>
            </Box>
          </Grid>

          {/* SKU */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="sku"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="SKU *"
                  placeholder="GLOW-SERUM-01"
                  error={!!errors.sku}
                  helperText={errors.sku?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Category */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Category *</InputLabel>
                  <Select {...field} label="Category *">
                    {categories.map((c) => (
                      <MenuItem key={c} value={c}>
                        {c}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
          </Grid>

          {/* Brand */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="brand"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Brand *"
                  error={!!errors.brand}
                  helperText={errors.brand?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Short Description / Spec */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="subtitle"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Short Description / Spec *"
                  placeholder="e.g. 30 ml · Vitamin C 15% Glow Elixir"
                  error={!!errors.subtitle}
                  helperText={errors.subtitle?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Product Status */}
          <Grid item xs={12} sm={3}>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Product Status *</InputLabel>
                  <Select {...field} label="Product Status *">
                    <MenuItem value="ACTIVE">Active (Published)</MenuItem>
                    <MenuItem value="DRAFT">Draft (Hidden)</MenuItem>
                    <MenuItem value="ARCHIVED">Archived</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </Grid>

          {/* Badge */}
          <Grid item xs={12} sm={3}>
            <Controller
              name="badge"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Badge</InputLabel>
                  <Select {...field} label="Badge">
                    <MenuItem value="">None</MenuItem>
                    <MenuItem value="Bestseller">Bestseller</MenuItem>
                    <MenuItem value="New">New</MenuItem>
                    <MenuItem value="Sale">Sale</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </Grid>

          {/* Regular Price */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="regularPrice"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Regular Price / MRP (₹) *"
                  type="number"
                  error={!!errors.regularPrice}
                  helperText={errors.regularPrice?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Sale Price */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="salePrice"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Sale Price (₹) (Optional)"
                  type="number"
                  error={!!errors.salePrice}
                  helperText={errors.salePrice?.message || 'Leave blank if no discount'}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Stock Quantity */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="stockCount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Stock Quantity *"
                  type="number"
                  error={!!errors.stockCount}
                  helperText={errors.stockCount?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Multi-Image Upload & Gallery Management */}
          <Grid item xs={12}>
            <ProductImageUploader
              images={imageAssets}
              onChange={handleImageAssetsChange}
              persistedPublicIds={persistedPublicIds}
            />
          </Grid>

          {/* Flags: Featured / Best Seller / New Arrival */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 1, sm: 3 } }}>
              <Controller
                name="isFeatured"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={Boolean(field.value)}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Featured Product"
                  />
                )}
              />

              <Controller
                name="isBestseller"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={Boolean(field.value)}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Best Seller"
                  />
                )}
              />

              <Controller
                name="isNew"
                control={control}
                render={({ field }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={Boolean(field.value)}
                        onChange={(e) => field.onChange(e.target.checked)}
                        color="primary"
                      />
                    }
                    label="New Arrival"
                  />
                )}
              />
            </Box>
          </Grid>

          {/* Illustration Type */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="illustrationType"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Fallback Illustration *</InputLabel>
                  <Select {...field} label="Fallback Illustration *">
                    {illustrationTypes.map((t) => (
                      <MenuItem key={t} value={t}>
                        {t}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
          </Grid>

          {/* Tint Background */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="tintBg"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Tint Background *</InputLabel>
                  <Select {...field} label="Tint Background *">
                    {tintOptions.map((t) => (
                      <MenuItem key={t.value} value={t.value}>
                        {t.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
          </Grid>

          {/* Full Description */}
          <Grid item xs={12}>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Full Description *"
                  multiline
                  rows={4}
                  error={!!errors.description}
                  helperText={errors.description?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* How to Use */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="howToUse"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="How to Use"
                  multiline
                  rows={2}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Ingredients */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="ingredients"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Ingredients List"
                  multiline
                  rows={2}
                  fullWidth
                />
              )}
            />
          </Grid>
        </Grid>

        <Box sx={formActionsSx}>
          <Button
            variant="outlined"
            color="secondary"
            onClick={handleCancel}
            disabled={isLoading}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={isLoading}
            sx={submitBtnSx}
          >
            {isLoading ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <CircularProgress size={18} color="inherit" />
                <span>{mode === 'edit' ? 'Updating...' : 'Saving...'}</span>
              </Box>
            ) : mode === 'edit' ? (
              'Update product'
            ) : (
              'Save product'
            )}
          </Button>
        </Box>
      </Box>
    </Card>
  );
});
