'use client';

import * as React from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  LinearProgress,
  TextField,
  Typography,
} from '@mui/material';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DeleteIcon from '@mui/icons-material/Delete';
import StarIcon from '@mui/icons-material/Star';
import { SafeImage } from '@/components/common/SafeImage';
import { getOptimizedCloudinaryUrl } from '@/lib/cloudinaryUrl';
import { ProductImageAsset } from '@/types/product';
import { ProductImageUploaderProps } from './ProductImageUploader.types';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const ProductImageUploader: React.FC<ProductImageUploaderProps> = ({
  images,
  onChange,
  persistedPublicIds = [],
  maxFiles = 10,
}) => {
  const [manualUrl, setManualUrl] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState<{
    completed: number;
    total: number;
  } | null>(null);
  const [removingIdx, setRemovingIdx] = React.useState<number | null>(null);

  const isUploading = uploadProgress !== null;

  const handleSelectFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    setErrorMsg(null);

    if (images.length + files.length > maxFiles) {
      setErrorMsg(`You can attach up to ${maxFiles} images per product.`);
      return;
    }

    for (const file of files) {
      if (!ALLOWED_TYPES.has(file.type.toLowerCase())) {
        setErrorMsg(
          `"${file.name}" is not a supported image format. Allowed: JPEG, PNG, WEBP.`
        );
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setErrorMsg(`"${file.name}" exceeds the 5MB upload size limit.`);
        return;
      }
    }

    const uploadedBatch: ProductImageAsset[] = [];
    setUploadProgress({ completed: 0, total: files.length });

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/upload', {
          method: 'POST',
          credentials: 'include',
          body: formData,
        });

        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
          const serverMsg =
            payload?.error?.message ||
            payload?.message ||
            `Failed to upload "${file.name}".`;
          throw new Error(serverMsg);
        }

        if (!payload?.url || !payload?.publicId) {
          throw new Error(`Invalid upload response for "${file.name}".`);
        }

        uploadedBatch.push({
          url: payload.url,
          publicId: payload.publicId,
        });
        setUploadProgress({ completed: i + 1, total: files.length });
      }

      onChange([...images, ...uploadedBatch]);
    } catch (err) {
      if (uploadedBatch.length > 0) {
        onChange([...images, ...uploadedBatch]);
      }
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to upload image(s).'
      );
    } finally {
      setUploadProgress(null);
    }
  };

  const handleAddManualUrl = () => {
    const trimmed = manualUrl.trim();
    if (!trimmed) return;
    setErrorMsg(null);
    onChange([...images, { url: trimmed, publicId: null }]);
    setManualUrl('');
  };

  const handleSetPrimary = (index: number) => {
    if (index <= 0 || index >= images.length) return;
    const copy = [...images];
    const [chosen] = copy.splice(index, 1);
    copy.unshift(chosen);
    onChange(copy);
  };

  const handleRemove = async (index: number) => {
    const target = images[index];
    if (!target) return;

    setErrorMsg(null);

    // If this image was freshly uploaded in the current unsaved session, clean up Cloudinary immediately.
    // Saved DB images are cleaned up atomically on Save so "Cancel" never deletes saved images.
    const isFreshUnsavedCloudinary =
      Boolean(target.publicId) &&
      !persistedPublicIds.includes(target.publicId as string);

    if (isFreshUnsavedCloudinary && target.publicId) {
      setRemovingIdx(index);
      try {
        await fetch(
          `/api/upload?publicId=${encodeURIComponent(target.publicId)}`,
          {
            method: 'DELETE',
            credentials: 'include',
          }
        );
      } catch {
        // Non-blocking cleanup
      } finally {
        setRemovingIdx(null);
      }
    }

    onChange(images.filter((_, idx) => idx !== index));
  };

  const progressPercent = uploadProgress
    ? Math.round((uploadProgress.completed / uploadProgress.total) * 100)
    : 0;

  return (
    <Box
      sx={{
        p: { xs: 1.75, sm: 2.25 },
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 3,
        backgroundColor: 'background.default',
      }}
    >
      <Typography variant="subtitle2" fontWeight={700} gutterBottom>
        Product Images &amp; Primary Thumbnail
      </Typography>
      <Typography
        variant="caption"
        color="text.secondary"
        display="block"
        sx={{ mb: 2 }}
      >
        Upload JPEG, PNG, or WEBP photos (max 5MB each) or paste a local/external URL.
        The first image is used as the primary product card image.
      </Typography>

      {errorMsg && (
        <Alert
          severity="error"
          onClose={() => setErrorMsg(null)}
          sx={{ mb: 2, borderRadius: 2 }}
        >
          {errorMsg}
        </Alert>
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 1.5,
          alignItems: { xs: 'stretch', sm: 'center' },
          mb: 2,
        }}
      >
        <Button
          component="label"
          variant="contained"
          color="secondary"
          startIcon={
            isUploading ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <CloudUploadIcon />
            )
          }
          disabled={isUploading}
          sx={{ borderRadius: '999px', minHeight: 44, flexShrink: 0 }}
        >
          {isUploading ? 'Uploading...' : 'Upload Images'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            hidden
            onChange={handleSelectFiles}
          />
        </Button>

        <Box sx={{ display: 'flex', gap: 1, flexGrow: 1 }}>
          <TextField
            placeholder="Or paste image URL (e.g. /images/products/...)"
            size="small"
            fullWidth
            value={manualUrl}
            onChange={(e) => setManualUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddManualUrl();
              }
            }}
          />
          <Button
            type="button"
            variant="outlined"
            color="secondary"
            onClick={handleAddManualUrl}
            disabled={!manualUrl.trim() || isUploading}
            sx={{ flexShrink: 0, minHeight: 40 }}
          >
            Add
          </Button>
        </Box>
      </Box>

      {uploadProgress && (
        <Box sx={{ mb: 2 }}>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{ height: 6, borderRadius: 3, mb: 0.5 }}
          />
          <Typography variant="caption" color="text.secondary">
            Uploading {uploadProgress.completed} of {uploadProgress.total}{' '}
            image(s)...
          </Typography>
        </Box>
      )}

      {images.length > 0 && (
        <Grid container spacing={1.5}>
          {images.map((item, idx) => (
            <Grid
              item
              xs={6}
              sm={4}
              md={3}
              key={`${item.publicId || item.url}-${idx}`}
            >
              <Box
                sx={{
                  p: 1,
                  border: '1px solid',
                  borderColor: idx === 0 ? 'primary.main' : 'divider',
                  borderRadius: 2.5,
                  backgroundColor: '#FFFFFF',
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    height: 110,
                    borderRadius: 2,
                    overflow: 'hidden',
                    backgroundColor: 'blushSurface',
                    mb: 1,
                  }}
                >
                  <SafeImage
                    src={getOptimizedCloudinaryUrl(item.url, 400)}
                    alt={`Product preview ${idx + 1}`}
                    fill
                    sizes="(max-width: 600px) 45vw, 160px"
                    style={{ objectFit: 'contain' }}
                  />
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 0.5,
                  }}
                >
                  {idx === 0 ? (
                    <Chip
                      icon={<StarIcon sx={{ fontSize: 14 }} />}
                      label="Primary"
                      size="small"
                      color="primary"
                    />
                  ) : (
                    <Button
                      size="small"
                      onClick={() => handleSetPrimary(idx)}
                      sx={{ fontSize: '0.7rem', p: 0.5, minHeight: 32 }}
                    >
                      Set Primary
                    </Button>
                  )}

                  <IconButton
                    aria-label={`Remove image ${idx + 1}`}
                    size="small"
                    color="error"
                    disabled={removingIdx === idx}
                    onClick={() => handleRemove(idx)}
                  >
                    {removingIdx === idx ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <DeleteIcon fontSize="small" />
                    )}
                  </IconButton>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
};
