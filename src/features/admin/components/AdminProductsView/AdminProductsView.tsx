'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Button,
  Chip,
  LinearProgress,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  InputAdornment,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import {
  ConfirmDialog,
  EmptyState,
  QueryErrorState,
  SafeImage,
  TableSkeleton,
} from '@/components/common';
import type { ProductStatus } from '@/types/product';
import { categories } from '../ProductForm/ProductForm.constants';
import { AdminProductsViewProps } from './AdminProductsView.types';
import { useAdminProducts } from './useAdminProducts';
import {
  productsWrapperSx,
  headerFlexSx,
  titleSx,
  addBtnSx,
  tableCardSx,
  getThumbnailSx,
} from './AdminProductsView.styles';

function getStatusColors(status?: ProductStatus) {
  switch (status) {
    case 'DRAFT':
      return { bg: '#E3ECFA', color: '#1E4E8C' };
    case 'ARCHIVED':
      return { bg: '#F6DADD', color: '#9A2E3B' };
    default:
      return { bg: '#E0ECE3', color: '#4C6657' };
  }
}

export const AdminProductsView = React.memo(function AdminProductsView({
  sx,
}: AdminProductsViewProps) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));
  const {
    paginatedProducts,
    totalCount,
    searchInput,
    setSearchInput,
    categoryFilter,
    setCategoryFilter,
    statusFilter,
    setStatusFilter,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    deleteTarget,
    setDeleteTarget,
    isDeleting,
    handleConfirmDelete,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useAdminProducts();

  return (
    <Box sx={[productsWrapperSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={{ ...headerFlexSx, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h3" component="h1" sx={titleSx}>
            Products Catalogue
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Manage products, SKUs, pricing, galleries, stock, and publication status.
          </Typography>
        </Box>

        <Button
          component={Link}
          href="/admin/products/new"
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={addBtnSx}
        >
          Add product
        </Button>
      </Box>

      {/* Search & Filters */}
      <Card
        sx={{
          p: { xs: 2, sm: 2.5 },
          mb: 2.5,
          borderRadius: '1px',
          border: '1px solid',
          borderColor: 'divider',
          backgroundColor: '#FFFFFF',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 1.5,
            alignItems: { xs: 'stretch', sm: 'center' },
          }}
        >
          <TextField
            size="small"
            placeholder="Search by name, SKU, or brand..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            sx={{ flexGrow: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 170 } }}>
            <InputLabel>Category</InputLabel>
            <Select
              label="Category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <MenuItem value="ALL">All categories</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 150 } }}>
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | ProductStatus)
              }
            >
              <MenuItem value="ALL">All statuses</MenuItem>
              <MenuItem value="ACTIVE">Active</MenuItem>
              <MenuItem value="DRAFT">Draft</MenuItem>
              <MenuItem value="ARCHIVED">Archived</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Card>

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing products" />
      )}

      <Card sx={tableCardSx}>
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : isError ? (
          <QueryErrorState
            title="Unable to load products"
            message="Please retry loading the product catalogue."
            onRetry={refetch}
          />
        ) : totalCount === 0 ? (
          <EmptyState
            title="No matching products"
            description="Adjust your search/filters or add a new beauty product to the catalogue."
            actionText="Add product"
            actionHref="/admin/products/new"
          />
        ) : (
          <>
            {isXs ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, p: 1 }}>
                {paginatedProducts.map((p) => {
                  const statusTone = getStatusColors(p.status);
                  return (
                    <Box
                      key={p.id}
                      sx={{
                        p: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: '1px',
                        backgroundColor: 'background.default',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                        <Box sx={getThumbnailSx(p.tintBg)}>
                          <Box sx={{ position: 'relative', width: '85%', height: '85%' }}>
                            <SafeImage
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="44px"
                              fallbackType={p.illustrationType}
                              fallbackSize={28}
                              fallbackColor={p.shades?.[0]?.hex}
                              style={{ objectFit: 'contain' }}
                            />
                          </Box>
                        </Box>
                        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                          <Typography variant="body2" fontWeight={700} noWrap>
                            {p.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap display="block">
                            {p.sku || 'N/A'} · {p.category}
                          </Typography>
                        </Box>
                        <Chip
                          label={p.status || 'ACTIVE'}
                          size="small"
                          sx={{
                            backgroundColor: statusTone.bg,
                            color: statusTone.color,
                            fontWeight: 600,
                          }}
                        />
                      </Box>

                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {formatPrice(p.price)}
                          </Typography>
                          <Chip
                            label={`${p.stockCount} units`}
                            size="small"
                            sx={{
                              backgroundColor: p.stockCount <= 5 ? '#FBEBC8' : '#E0ECE3',
                              color: p.stockCount <= 5 ? '#8A5A00' : '#4C6657',
                              fontWeight: 600,
                            }}
                          />
                        </Box>

                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <IconButton
                            component={Link}
                            href={`/admin/products/${encodeURIComponent(p.slug)}/edit`}
                            aria-label={`Edit ${p.name}`}
                            size="small"
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            aria-label={`Delete ${p.name}`}
                            size="small"
                            color="error"
                            onClick={() => setDeleteTarget(p)}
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
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>PRODUCT</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>SKU</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CATEGORY</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>PRICE</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>STOCK</TableCell>
                      <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>STATUS</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                        ACTIONS
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {paginatedProducts.map((p) => {
                      const statusTone = getStatusColors(p.status);
                      return (
                        <TableRow key={p.id} hover sx={{ '& td': { borderColor: 'divider' } }}>
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Box sx={getThumbnailSx(p.tintBg)}>
                                <Box sx={{ position: 'relative', width: '85%', height: '85%' }}>
                                  <SafeImage
                                    src={p.image}
                                    alt={p.name}
                                    fill
                                    sizes="44px"
                                    fallbackType={p.illustrationType}
                                    fallbackSize={30}
                                    fallbackColor={p.shades?.[0]?.hex}
                                    style={{ objectFit: 'contain' }}
                                  />
                                </Box>
                              </Box>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {p.name}
                                </Typography>
                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                  {p.brand || 'Glow & Co.'} {p.isFeatured ? '· Featured' : ''}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>

                          <TableCell>
                            <Typography variant="caption" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                              {p.sku || '—'}
                            </Typography>
                          </TableCell>

                          <TableCell>{p.category}</TableCell>

                          <TableCell>
                            <Typography variant="body2" fontWeight={600}>
                              {formatPrice(p.price)}
                            </Typography>
                            {p.originalPrice && p.originalPrice > p.price && (
                              <Typography
                                variant="caption"
                                sx={{ color: 'text.secondary', textDecoration: 'line-through' }}
                              >
                                {formatPrice(p.originalPrice)}
                              </Typography>
                            )}
                          </TableCell>

                          <TableCell>
                            <Chip
                              label={`${p.stockCount} units`}
                              size="small"
                              sx={{
                                backgroundColor: p.stockCount <= 5 ? '#FBEBC8' : '#E0ECE3',
                                color: p.stockCount <= 5 ? '#8A5A00' : '#4C6657',
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>

                          <TableCell>
                            <Chip
                              label={p.status || 'ACTIVE'}
                              size="small"
                              sx={{
                                backgroundColor: statusTone.bg,
                                color: statusTone.color,
                                fontWeight: 600,
                              }}
                            />
                          </TableCell>

                          <TableCell align="right">
                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                              <IconButton
                                component={Link}
                                href={`/admin/products/${encodeURIComponent(p.slug)}/edit`}
                                aria-label={`Edit ${p.name}`}
                                size="small"
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                              <IconButton
                                aria-label={`Delete ${p.name}`}
                                size="small"
                                color="error"
                                onClick={() => setDeleteTarget(p)}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                              <Button
                                component={Link}
                                href={`/product/${p.slug}`}
                                target="_blank"
                                size="small"
                                sx={{
                                  ml: 0.5,
                                  textDecoration: 'underline',
                                  color: 'primary.main',
                                }}
                              >
                                Live
                              </Button>
                            </Box>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={(_, newPage) => setPage(newPage)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                setRowsPerPage(parseInt(e.target.value, 10));
                setPage(0);
              }}
              rowsPerPageOptions={[5, 10, 25]}
            />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to remove "${deleteTarget?.name || ''}" from your active store catalogue? Historical orders will remain preserved.`}
        confirmText="Confirm Delete"
        cancelText="Cancel"
        severity="error"
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
});
