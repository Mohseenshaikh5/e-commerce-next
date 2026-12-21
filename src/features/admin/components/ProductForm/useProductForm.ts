'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  adminProductSchema,
  AdminProductFormData,
} from '../../schemas/adminSchemas';
import {
  useAddProductMutation,
  useUpdateProductMutation,
} from '@/store/api/productsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { Product, ProductBadge, ProductImageAsset } from '@/types/product';

export function slugifyText(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');
}

export function useProductForm(
  onSuccess?: () => void,
  mode: 'create' | 'edit' = 'create',
  initialProduct?: Product
) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [addProduct, { isLoading: isCreating }] = useAddProductMutation();
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const initialImageAssets: ProductImageAsset[] = React.useMemo(() => {
    if (!initialProduct) return [];
    if (initialProduct.imageAssets && initialProduct.imageAssets.length > 0) {
      return initialProduct.imageAssets.map((a) => ({
        id: a.id,
        url: a.url,
        publicId: a.publicId ?? null,
      }));
    }
    if (initialProduct.images && initialProduct.images.length > 0) {
      return initialProduct.images.map((url) => ({ url, publicId: null }));
    }
    return initialProduct.image
      ? [{ url: initialProduct.image, publicId: null }]
      : [];
  }, [initialProduct]);

  const persistedPublicIds = React.useMemo(
    () =>
      initialImageAssets
        .map((a) => a.publicId)
        .filter((id): id is string => Boolean(id)),
    [initialImageAssets]
  );

  const initialImages = React.useMemo(
    () => initialImageAssets.map((a) => a.url),
    [initialImageAssets]
  );

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AdminProductFormData>({
    resolver: zodResolver(adminProductSchema),
    defaultValues: {
      name: initialProduct?.name || '',
      slug: initialProduct?.slug || '',
      sku: initialProduct?.sku || '',
      category: initialProduct?.category || 'Skincare',
      brand: initialProduct?.brand || 'Glow & Co.',
      subtitle: initialProduct?.shortDescription || initialProduct?.subtitle || '',
      regularPrice: initialProduct?.regularPrice ?? initialProduct?.originalPrice ?? initialProduct?.price ?? 699,
      salePrice:
        initialProduct?.salePrice ??
        (initialProduct?.originalPrice && initialProduct.originalPrice > initialProduct.price
          ? initialProduct.price
          : ''),
      description: initialProduct?.description || '',
      howToUse: initialProduct?.howToUse || '',
      ingredients: initialProduct?.ingredients || '',
      shippingReturns: initialProduct?.shippingReturns || '',
      stockCount: initialProduct?.stockCount ?? 20,
      images: initialImages,
      imageAssets: initialImageAssets,
      illustrationType: initialProduct?.illustrationType || 'serum',
      tintBg: initialProduct?.tintBg || '#F3E1DC',
      badge: initialProduct?.badge || (mode === 'create' ? 'New' : ''),
      isFeatured: Boolean(initialProduct?.isFeatured),
      isBestseller: Boolean(initialProduct?.isBestseller),
      isNew: initialProduct?.isNew ?? (mode === 'create'),
      status: initialProduct?.status || 'ACTIVE',
      concerns: initialProduct?.concerns || [],
      skinTypes: initialProduct?.skinTypes || [],
    },
  });

  const watchedImageAssets = watch('imageAssets');
  const imageAssets = React.useMemo(
    () => watchedImageAssets || [],
    [watchedImageAssets]
  );
  const productName = watch('name');
  const currentSlug = watch('slug');

  // Auto-populate slug on create when slug hasn't been manually edited
  React.useEffect(() => {
    if (mode === 'create' && productName && !currentSlug) {
      // Leave blank until blur or generate helper; provide quick auto-fill button or fallback on submit
    }
  }, [mode, productName, currentSlug]);

  const handleGenerateSlug = React.useCallback(() => {
    if (!productName) return;
    setValue('slug', slugifyText(productName), { shouldValidate: true });
  }, [productName, setValue]);

  const handleImageAssetsChange = React.useCallback(
    (nextAssets: ProductImageAsset[]) => {
      setValue('imageAssets', nextAssets, { shouldDirty: true });
      setValue(
        'images',
        nextAssets.map((a) => a.url),
        { shouldDirty: true }
      );
    },
    [setValue]
  );

  const onSubmit = React.useCallback(
    async (data: AdminProductFormData) => {
      const finalSlug = slugifyText(data.slug || data.name);
      const parsedSale =
        data.salePrice === '' || data.salePrice === undefined || Number(data.salePrice) <= 0
          ? null
          : Number(data.salePrice);

      const payload = {
        name: data.name.trim(),
        slug: finalSlug,
        sku: data.sku.trim().toUpperCase(),
        brand: data.brand.trim(),
        category: data.category,
        categorySlug: slugifyText(data.category),
        subtitle: data.subtitle.trim(),
        shortDescription: data.subtitle.trim(),
        description: data.description.trim(),
        howToUse: data.howToUse?.trim() || undefined,
        ingredients: data.ingredients?.trim() || undefined,
        shippingReturns: data.shippingReturns?.trim() || undefined,
        regularPrice: Number(data.regularPrice),
        salePrice: parsedSale,
        stockCount: Number(data.stockCount),
        images: data.imageAssets.map((a) => a.url),
        imageAssets: data.imageAssets,
        image: data.imageAssets[0]?.url || undefined,
        illustrationType: data.illustrationType,
        tintBg: data.tintBg,
        badge: (data.badge as ProductBadge) || undefined,
        isFeatured: Boolean(data.isFeatured),
        isBestseller: Boolean(data.isBestseller),
        isNew: Boolean(data.isNew),
        status: data.status,
        concerns: data.concerns,
        skinTypes: data.skinTypes,
      };

      try {
        if (mode === 'edit' && initialProduct) {
          await updateProduct({
            slug: initialProduct.slug,
            data: payload,
          }).unwrap();
          dispatch(
            showNotification({
              message: `Product "${data.name}" updated successfully!`,
              severity: 'success',
            })
          );
        } else {
          await addProduct(payload).unwrap();
          dispatch(
            showNotification({
              message: `Product "${data.name}" added successfully!`,
              severity: 'success',
            })
          );
        }

        if (onSuccess) {
          onSuccess();
        } else {
          router.push('/admin/products');
        }
      } catch (err: unknown) {
        const errorObj = err as { data?: { error?: { message?: string } } };
        dispatch(
          showNotification({
            message:
              errorObj?.data?.error?.message ||
              `Failed to ${mode === 'edit' ? 'update' : 'add'} product.`,
            severity: 'error',
          })
        );
      }
    },
    [mode, initialProduct, addProduct, updateProduct, dispatch, router, onSuccess]
  );

  const handleCancel = React.useCallback(() => {
    router.push('/admin/products');
  }, [router]);

  return {
    control,
    handleSubmit,
    errors,
    onSubmit,
    isLoading: isCreating || isUpdating,
    imageAssets,
    persistedPublicIds,
    handleGenerateSlug,
    handleImageAssetsChange,
    handleCancel,
  };
}
