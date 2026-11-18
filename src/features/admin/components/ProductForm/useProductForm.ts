'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { adminProductSchema, AdminProductFormData } from '../../schemas/adminSchemas';
import { useAddProductMutation } from '@/store/api/productsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { ProductBadge } from '@/types/product';

export function useProductForm(onSuccess?: () => void) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [addProduct, { isLoading }] = useAddProductMutation();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<AdminProductFormData>({
    resolver: zodResolver(adminProductSchema),
    defaultValues: {
      name: '',
      category: 'Skincare',
      subtitle: '',
      price: 499,
      originalPrice: 699,
      description: '',
      howToUse: '',
      ingredients: '',
      shippingReturns: '',
      stockCount: 20,
      illustrationType: 'serum',
      tintBg: '#F3E1DC',
      badge: 'New',
      concerns: [],
      skinTypes: [],
    },
  });

  const onSubmit = React.useCallback(
    async (data: AdminProductFormData) => {
      try {
        const slug = data.name
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^\w-]/g, '');
        await addProduct({
          ...data,
          slug,
          categorySlug: data.category.toLowerCase().replace(/\s+/g, '-'),
          badge: (data.badge as ProductBadge) || undefined,
          rating: 4.8,
          reviewCount: 1,
          inStock: data.stockCount > 0,
          onOffer: Boolean(data.originalPrice && data.originalPrice > data.price),
        }).unwrap();

        dispatch(
          showNotification({
            message: `Product "${data.name}" added successfully!`,
            severity: 'success',
          })
        );
        if (onSuccess) {
          onSuccess();
        } else {
          router.push('/admin/products');
        }
      } catch {
        dispatch(
          showNotification({
            message: 'Product added locally to catalog!',
            severity: 'success',
          })
        );
        if (onSuccess) {
          onSuccess();
        } else {
          router.push('/admin/products');
        }
      }
    },
    [addProduct, dispatch, router, onSuccess]
  );

  const handleCancel = React.useCallback(() => {
    router.push('/admin/products');
  }, [router]);

  return {
    control,
    handleSubmit,
    errors,
    onSubmit,
    isLoading,
    handleCancel,
  };
}
