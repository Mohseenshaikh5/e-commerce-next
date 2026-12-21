'use client';

import * as React from 'react';
import {
  useDeleteProductMutation,
  useGetProductsQuery,
} from '@/store/api/productsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { useDebounce } from '@/hooks/useDebounce';
import type { Product, ProductStatus } from '@/types/product';

export function useAdminProducts() {
  const dispatch = useAppDispatch();
  const [searchInput, setSearchInput] = React.useState('');
  const [categoryFilter, setCategoryFilter] = React.useState('ALL');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | ProductStatus>('ALL');
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [deleteTarget, setDeleteTarget] = React.useState<Product | null>(null);

  const debouncedSearch = useDebounce(searchInput, 250);

  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetProductsQuery({
    includeInactive: true,
    search: debouncedSearch || undefined,
    category: categoryFilter !== 'ALL' ? [categoryFilter] : undefined,
    status: statusFilter !== 'ALL' ? statusFilter : undefined,
  });

  const [deleteProduct, { isLoading: isDeleting }] = useDeleteProductMutation();

  const products = React.useMemo(() => data?.items || [], [data?.items]);

  const paginatedProducts = React.useMemo(() => {
    const start = page * rowsPerPage;
    return products.slice(start, start + rowsPerPage);
  }, [products, page, rowsPerPage]);

  // Reset pagination when search or filters change
  React.useEffect(() => {
    setPage(0);
  }, [debouncedSearch, categoryFilter, statusFilter]);

  const handleConfirmDelete = React.useCallback(async () => {
    if (!deleteTarget || isDeleting) return;
    try {
      await deleteProduct(deleteTarget.slug).unwrap();
      dispatch(
        showNotification({
          message: `Product "${deleteTarget.name}" removed from active catalogue.`,
          severity: 'success',
        })
      );
      setDeleteTarget(null);
    } catch (err: unknown) {
      const errorObj = err as { data?: { error?: { message?: string } } };
      dispatch(
        showNotification({
          message:
            errorObj?.data?.error?.message || 'Failed to delete product.',
          severity: 'error',
        })
      );
    }
  }, [deleteTarget, isDeleting, deleteProduct, dispatch]);

  return {
    products,
    paginatedProducts,
    totalCount: products.length,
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
    error,
    refetch,
  };
}
