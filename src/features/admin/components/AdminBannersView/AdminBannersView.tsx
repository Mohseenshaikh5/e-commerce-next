'use client';

import * as React from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  IconButton,
  InputLabel,
  LinearProgress,
  MenuItem,
  Select,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import {
  ConfirmDialog,
  EmptyState,
  QueryErrorState,
  SafeImage,
  TableSkeleton,
} from '@/components/common';
import { formatDate } from '@/lib/format';
import type { BannerGradientTheme } from '@/types/banner';
import type { AdminBannersViewProps } from './AdminBannersView.types';
import {
  addBtnSx,
  headerRowSx,
  rootSx,
  tableCardSx,
  thumbnailBoxSx,
  titleSx,
} from './AdminBannersView.styles';
import { getBannerScheduleStatus, useAdminBanners } from './useAdminBanners';

const THEME_OPTIONS: { value: BannerGradientTheme; label: string }[] = [
  { value: 'rose', label: 'Rose Silk' },
  { value: 'peach', label: 'Apricot Glow' },
  { value: 'berry', label: 'Velvet Berry' },
  { value: 'lavender', label: 'Orchid Mist' },
  { value: 'emerald', label: 'Botanical Sage' },
];

export const AdminBannersView = React.memo(function AdminBannersView({
  sx,
}: AdminBannersViewProps) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));

  const {
    banners,
    isLoading,
    isFetching,
    isError,
    refetch,
    dialogOpen,
    editingBanner,
    deleteTarget,
    setDeleteTarget,
    form,
    formError,
    isSaving,
    isUploading,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseDialog,
    handleFieldChange,
    handleImageFileChange,
    handleSubmit,
    handleConfirmDelete,
  } = useAdminBanners();

  return (
    <Box sx={[rootSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={headerRowSx}>
        <Box>
          <Typography variant="h3" component="h1" sx={titleSx}>
            Hero Banners
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage homepage flip-card banners, promotional images, schedules, and display order.
          </Typography>
        </Box>

        <Button
          onClick={handleOpenCreate}
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={addBtnSx}
        >
          Add Banner
        </Button>
      </Box>

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing banners" />
      )}

      <Card sx={tableCardSx}>
        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : isError ? (
          <QueryErrorState
            title="Unable to load hero banners"
            message="Please retry loading the promotional banners list."
            onRetry={refetch}
          />
        ) : banners.length === 0 ? (
          <EmptyState
            title="No hero banners configured"
            description="Add your first promotional banner to feature it in the homepage flip-card carousel."
            actionText="Add Banner"
            onAction={handleOpenCreate}
          />
        ) : isXs ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 2 }}>
            {banners.map((banner) => {
              const status = getBannerScheduleStatus(banner);
              return (
                <Box
                  key={banner.id}
                  sx={{
                    p: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 3,
                    backgroundColor: 'background.default',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                    <Box sx={thumbnailBoxSx}>
                      <SafeImage
                        src={banner.imageUrl}
                        alt={banner.title}
                        fill
                        sizes="72px"
                        style={{ objectFit: 'contain' }}
                      />
                    </Box>
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {banner.title.replace(/\n/g, ' ')}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap display="block">
                        Order #{banner.displayOrder} · {banner.ctaText}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={status.label}
                      size="small"
                      sx={{ backgroundColor: status.bg, color: status.color, fontWeight: 600 }}
                    />

                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton
                        aria-label={`Edit ${banner.title}`}
                        onClick={() => handleOpenEdit(banner)}
                        size="small"
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        aria-label={`Delete ${banner.title}`}
                        onClick={() => setDeleteTarget(banner)}
                        size="small"
                        color="error"
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Box>
        ) : (
          <TableContainer sx={{ overflowX: 'auto' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ '& th': { borderBottom: '1px solid', borderColor: 'divider' } }}>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>BANNER</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CTA LINK</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>SCHEDULE</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>ORDER</TableCell>
                  <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>STATUS</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                    ACTIONS
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {banners.map((banner) => {
                  const status = getBannerScheduleStatus(banner);
                  return (
                    <TableRow key={banner.id} hover sx={{ '& td': { borderColor: 'divider' } }}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Box sx={thumbnailBoxSx}>
                            <SafeImage
                              src={banner.imageUrl}
                              alt={banner.title}
                              fill
                              sizes="72px"
                              style={{ objectFit: 'contain' }}
                            />
                          </Box>
                          <Box sx={{ maxWidth: 260 }}>
                            <Typography variant="body2" fontWeight={700} noWrap>
                              {banner.title.replace(/\n/g, ' ')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" noWrap display="block">
                              {banner.subtitle}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight={600}>
                          {banner.ctaText}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {banner.ctaUrl}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography variant="caption" color="text.secondary" display="block">
                          From: {banner.startsAt ? formatDate(banner.startsAt) : 'Immediate'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Until: {banner.endsAt ? formatDate(banner.endsAt) : 'No expiry'}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ fontWeight: 600 }}>#{banner.displayOrder}</TableCell>

                      <TableCell>
                        <Chip
                          label={status.label}
                          size="small"
                          sx={{
                            backgroundColor: status.bg,
                            color: status.color,
                            fontWeight: 600,
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Box sx={{ display: 'inline-flex', gap: 0.5 }}>
                          <IconButton
                            aria-label={`Edit ${banner.title}`}
                            onClick={() => handleOpenEdit(banner)}
                            size="small"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            aria-label={`Delete ${banner.title}`}
                            onClick={() => setDeleteTarget(banner)}
                            size="small"
                            color="error"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>

      {/* Add / Edit Banner Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="md"
        PaperProps={{ sx: { borderRadius: 4, p: { xs: 0.5, sm: 1.5 } } }}
      >
        <DialogTitle sx={{ fontFamily: 'var(--font-fraunces), serif', fontWeight: 600 }}>
          {editingBanner ? 'Edit Hero Banner' : 'Add New Hero Banner'}
        </DialogTitle>

        <Box component="form" onSubmit={handleSubmit}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.25 }}>
            {formError && <Alert severity="error">{formError}</Alert>}

            {/* Image Upload & Preview */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 2,
                alignItems: { xs: 'stretch', sm: 'center' },
                p: 2,
                borderRadius: 3,
                border: '1px dashed',
                borderColor: 'divider',
                backgroundColor: 'background.default',
              }}
            >
              <Box
                sx={{
                  width: { xs: '100%', sm: 130 },
                  height: 96,
                  borderRadius: 2,
                  backgroundColor: '#FFFFFF',
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1px solid',
                  borderColor: 'divider',
                  flexShrink: 0,
                }}
              >
                <SafeImage
                  src={form.imageUrl}
                  alt="Banner preview"
                  fill
                  sizes="130px"
                  style={{ objectFit: 'contain' }}
                />
              </Box>

              <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                  <Button
                    component="label"
                    variant="outlined"
                    color="secondary"
                    startIcon={
                      isUploading ? <CircularProgress size={16} /> : <CloudUploadIcon />
                    }
                    disabled={isUploading}
                    sx={{ borderRadius: '999px' }}
                  >
                    {isUploading ? 'Uploading...' : 'Upload Banner Image'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/avif"
                      hidden
                      onChange={handleImageFileChange}
                    />
                  </Button>
                  <Typography variant="caption" color="text.secondary">
                    PNG, JPG, WEBP or AVIF (max 5MB)
                  </Typography>
                </Box>

                <TextField
                  label="Image URL *"
                  size="small"
                  fullWidth
                  value={form.imageUrl}
                  onChange={(e) => handleFieldChange('imageUrl', e.target.value)}
                />
              </Box>
            </Box>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <TextField
                  label="Banner Title * (use newline for editorial break)"
                  multiline
                  rows={2}
                  fullWidth
                  size="small"
                  value={form.title}
                  onChange={(e) => handleFieldChange('title', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Top Eyebrow Badge"
                  placeholder="NEW SEASON · GLOW"
                  fullWidth
                  size="small"
                  value={form.badgeText}
                  onChange={(e) => handleFieldChange('badgeText', e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Banner Subtitle *"
                  multiline
                  rows={2}
                  fullWidth
                  size="small"
                  value={form.subtitle}
                  onChange={(e) => handleFieldChange('subtitle', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="CTA Button Text *"
                  fullWidth
                  size="small"
                  value={form.ctaText}
                  onChange={(e) => handleFieldChange('ctaText', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="CTA Destination URL *"
                  placeholder="/shop/skincare"
                  fullWidth
                  size="small"
                  value={form.ctaUrl}
                  onChange={(e) => handleFieldChange('ctaUrl', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Flip Card Back Headline"
                  placeholder="20% Off Welcome Ritual"
                  fullWidth
                  size="small"
                  value={form.backTitle}
                  onChange={(e) => handleFieldChange('backTitle', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Gradient Theme</InputLabel>
                  <Select
                    label="Gradient Theme"
                    value={form.gradientTheme}
                    onChange={(e) =>
                      handleFieldChange(
                        'gradientTheme',
                        e.target.value as BannerGradientTheme
                      )
                    }
                  >
                    {THEME_OPTIONS.map((t) => (
                      <MenuItem key={t.value} value={t.value}>
                        {t.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Flip Card Back Description"
                  multiline
                  rows={2}
                  fullWidth
                  size="small"
                  value={form.backDescription}
                  onChange={(e) => handleFieldChange('backDescription', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Start Date & Time"
                  type="datetime-local"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  value={form.startsAt}
                  onChange={(e) => handleFieldChange('startsAt', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="End Date & Time"
                  type="datetime-local"
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  value={form.endsAt}
                  onChange={(e) => handleFieldChange('endsAt', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Display Order"
                  type="number"
                  fullWidth
                  size="small"
                  value={form.displayOrder}
                  onChange={(e) => handleFieldChange('displayOrder', e.target.value)}
                />
              </Grid>

              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.isActive}
                      onChange={(e) => handleFieldChange('isActive', e.target.checked)}
                      color="primary"
                    />
                  }
                  label="Active (Eligible to display on homepage)"
                />
              </Grid>
            </Grid>
          </DialogContent>

          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={handleCloseDialog} color="inherit" disabled={isSaving}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              disabled={isSaving || isUploading}
            >
              {isSaving ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CircularProgress size={18} color="inherit" />
                  <span>Saving...</span>
                </Box>
              ) : editingBanner ? (
                'Update Banner'
              ) : (
                'Create Banner'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hero Banner"
        message={`Are you sure you want to permanently remove "${deleteTarget?.title.replace(/\n/g, ' ') || ''}" from homepage promotions?`}
        confirmText="Delete Banner"
        cancelText="Cancel"
        severity="error"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
});
