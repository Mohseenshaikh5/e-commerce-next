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
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { ProductFormProps } from './ProductForm.types';
import { categories, illustrationTypes, tintOptions } from './ProductForm.constants';
import { useProductForm } from './useProductForm';
import {
  productFormCardSx,
  formActionsSx,
  submitBtnSx,
} from './ProductForm.styles';

export const ProductForm = React.memo(function ProductForm({
  onSuccess,
  sx,
}: ProductFormProps) {
  const {
    control,
    handleSubmit,
    errors,
    onSubmit,
    isLoading,
    handleCancel,
  } = useProductForm(onSuccess);

  return (
    <Card sx={[productFormCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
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

          {/* Category */}
          <Grid item xs={12} sm={6}>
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

          {/* Subtitle / Spec */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="subtitle"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Subtitle / Spec (e.g. 30 ml or 12 shades · 3.5 g) *"
                  error={!!errors.subtitle}
                  helperText={errors.subtitle?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Badge */}
          <Grid item xs={12} sm={6}>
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

          {/* Price */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="price"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Price (₹) *"
                  type="number"
                  error={!!errors.price}
                  helperText={errors.price?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Original Price */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="originalPrice"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Original / MRP (₹)"
                  type="number"
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Stock Count */}
          <Grid item xs={12} sm={4}>
            <Controller
              name="stockCount"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Initial Stock *"
                  type="number"
                  error={!!errors.stockCount}
                  helperText={errors.stockCount?.message}
                  fullWidth
                />
              )}
            />
          </Grid>

          {/* Illustration Type */}
          <Grid item xs={12} sm={6}>
            <Controller
              name="illustrationType"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth size="small">
                  <InputLabel>Illustration Icon *</InputLabel>
                  <Select {...field} label="Illustration Icon *">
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

          {/* Description */}
          <Grid item xs={12}>
            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Product Description *"
                  multiline
                  rows={3}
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
            {isLoading ? <CircularProgress size={20} /> : 'Save product'}
          </Button>
        </Box>
      </Box>
    </Card>
  );
});
