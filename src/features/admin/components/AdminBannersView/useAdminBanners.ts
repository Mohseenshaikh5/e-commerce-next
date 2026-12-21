'use client';

import * as React from 'react';
import {
  useCreateBannerMutation,
  useDeleteBannerMutation,
  useGetAllBannersQuery,
  useUpdateBannerMutation,
  useUploadImagesMutation,
} from '@/features/banners';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import type { BannerGradientTheme, HeroBanner } from '@/types/banner';

export interface BannerFormState {
  title: string;
  subtitle: string;
  badgeText: string;
  imageUrl: string;
  ctaText: string;
  ctaUrl: string;
  backTitle: string;
  backDescription: string;
  gradientTheme: BannerGradientTheme;
  isActive: boolean;
  startsAt: string;
  endsAt: string;
  displayOrder: string;
}

const DEFAULT_FORM: BannerFormState = {
  title: '',
  subtitle: '',
  badgeText: '',
  imageUrl: '/images/products/01_velvet_matte_lipstick.png',
  ctaText: 'Shop Now',
  ctaUrl: '/shop',
  backTitle: '',
  backDescription: '',
  gradientTheme: 'rose',
  isActive: true,
  startsAt: '',
  endsAt: '',
  displayOrder: '0',
};

function toDateTimeLocal(iso?: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getBannerScheduleStatus(banner: HeroBanner): {
  label: string;
  bg: string;
  color: string;
} {
  if (!banner.isActive) {
    return { label: 'Inactive', bg: '#F6DADD', color: '#9A2E3B' };
  }
  const now = Date.now();
  if (banner.startsAt && new Date(banner.startsAt).getTime() > now) {
    return { label: 'Scheduled', bg: '#E3ECFA', color: '#1E4E8C' };
  }
  if (banner.endsAt && new Date(banner.endsAt).getTime() < now) {
    return { label: 'Expired', bg: '#FBEBC8', color: '#8A5A00' };
  }
  return { label: 'Live Now', bg: '#E0ECE3', color: '#4C6657' };
}

export function useAdminBanners() {
  const dispatch = useAppDispatch();
  const {
    data: banners = [],
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetAllBannersQuery();

  const [createBanner, { isLoading: isCreating }] = useCreateBannerMutation();
  const [updateBanner, { isLoading: isUpdating }] = useUpdateBannerMutation();
  const [deleteBanner, { isLoading: isDeleting }] = useDeleteBannerMutation();
  const [uploadImages, { isLoading: isUploading }] = useUploadImagesMutation();

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingBanner, setEditingBanner] = React.useState<HeroBanner | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<HeroBanner | null>(null);
  const [form, setForm] = React.useState<BannerFormState>(DEFAULT_FORM);
  const [formError, setFormError] = React.useState('');

  const isSaving = isCreating || isUpdating;

  const handleOpenCreate = () => {
    setEditingBanner(null);
    setForm({
      ...DEFAULT_FORM,
      displayOrder: String(banners.length),
    });
    setFormError('');
    setDialogOpen(true);
  };

  const handleOpenEdit = (banner: HeroBanner) => {
    setEditingBanner(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle,
      badgeText: banner.badgeText || '',
      imageUrl: banner.imageUrl,
      ctaText: banner.ctaText,
      ctaUrl: banner.ctaUrl,
      backTitle: banner.backTitle || '',
      backDescription: banner.backDescription || '',
      gradientTheme: banner.gradientTheme || 'rose',
      isActive: banner.isActive,
      startsAt: toDateTimeLocal(banner.startsAt),
      endsAt: toDateTimeLocal(banner.endsAt),
      displayOrder: String(banner.displayOrder ?? 0),
    });
    setFormError('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (isSaving || isUploading) return;
    setDialogOpen(false);
  };

  const handleFieldChange = <K extends keyof BannerFormState>(
    key: K,
    value: BannerFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFormError('');
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await uploadImages(formData).unwrap();
      handleFieldChange('imageUrl', res.url);
      dispatch(
        showNotification({
          message: 'Banner image uploaded successfully!',
          severity: 'success',
        })
      );
    } catch (err: unknown) {
      const errorObj = err as { data?: { error?: { message?: string } } };
      dispatch(
        showNotification({
          message: errorObj?.data?.error?.message || 'Image upload failed.',
          severity: 'error',
        })
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (form.title.trim().length < 2) {
      setFormError('Banner title must be at least 2 characters.');
      return;
    }
    if (form.subtitle.trim().length < 2) {
      setFormError('Banner subtitle must be at least 2 characters.');
      return;
    }
    if (!form.imageUrl.trim()) {
      setFormError('Please upload a banner image or provide an image URL.');
      return;
    }

    const startsIso = form.startsAt ? new Date(form.startsAt).toISOString() : null;
    const endsIso = form.endsAt ? new Date(form.endsAt).toISOString() : null;
    if (startsIso && endsIso && new Date(startsIso) > new Date(endsIso)) {
      setFormError('End date must be on or after start date.');
      return;
    }

    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      badgeText: form.badgeText.trim() || undefined,
      imageUrl: form.imageUrl.trim(),
      ctaText: form.ctaText.trim() || 'Shop Now',
      ctaUrl: form.ctaUrl.trim() || '/shop',
      backTitle: form.backTitle.trim() || undefined,
      backDescription: form.backDescription.trim() || undefined,
      gradientTheme: form.gradientTheme,
      isActive: form.isActive,
      startsAt: startsIso,
      endsAt: endsIso,
      displayOrder: Math.max(0, Number(form.displayOrder) || 0),
    };

    try {
      if (editingBanner) {
        await updateBanner({ id: editingBanner.id, data: payload }).unwrap();
        dispatch(
          showNotification({
            message: 'Hero banner updated successfully!',
            severity: 'success',
          })
        );
      } else {
        await createBanner(payload).unwrap();
        dispatch(
          showNotification({
            message: 'Hero banner created and scheduled!',
            severity: 'success',
          })
        );
      }
      setDialogOpen(false);
    } catch (err: unknown) {
      const errorObj = err as { data?: { error?: { message?: string } } };
      const msg = errorObj?.data?.error?.message || 'Failed to save banner.';
      setFormError(msg);
      dispatch(showNotification({ message: msg, severity: 'error' }));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeleting) return;
    try {
      await deleteBanner(deleteTarget.id).unwrap();
      dispatch(
        showNotification({
          message: `Banner "${deleteTarget.title}" deleted.`,
          severity: 'success',
        })
      );
      setDeleteTarget(null);
    } catch {
      dispatch(
        showNotification({
          message: 'Failed to delete banner. Please try again.',
          severity: 'error',
        })
      );
    }
  };

  return {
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
    isDeleting,
    isUploading,
    handleOpenCreate,
    handleOpenEdit,
    handleCloseDialog,
    handleFieldChange,
    handleImageFileChange,
    handleSubmit,
    handleConfirmDelete,
  };
}
