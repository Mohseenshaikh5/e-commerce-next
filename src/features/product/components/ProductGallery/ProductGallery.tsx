'use client';

import * as React from 'react';
import { Box, Dialog, IconButton } from '@mui/material';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import CloseIcon from '@mui/icons-material/Close';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { SafeImage } from '@/components/common/SafeImage';
import { getOptimizedCloudinaryUrl } from '@/lib/cloudinaryUrl';
import { ProductGalleryProps } from './ProductGallery.types';
import { useProductGallery } from './useProductGallery';
import {
  rootStyles,
  getMainCanvasStyles,
  imageDropShadowStyles,
  illustrationFilterStyles,
  zoomHintBadgeStyles,
  thumbnailStripStyles,
  getThumbnailBoxStyles,
  thumbnailImageWrapperStyles,
} from './ProductGallery.styles';

export const ProductGallery = React.memo(function ProductGallery({
  illustrationType,
  tintBg,
  image,
  images,
  name,
  selectedShade,
}: ProductGalleryProps) {
  const { tintOptions, activeTintIndex, setActiveTintIndex } = useProductGallery(tintBg);
  const [zoomOpen, setZoomOpen] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);

  const galleryImages = React.useMemo(() => {
    if (images && images.length > 0) return images;
    return image ? [image] : [];
  }, [images, image]);

  const activeImage = galleryImages[activeTintIndex] || galleryImages[0];
  const slideCount = galleryImages.length > 1 ? galleryImages.length : tintOptions.length;
  const currentBg = tintOptions[activeTintIndex % tintOptions.length] || tintBg;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || slideCount <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 36) {
      if (diff > 0) {
        setActiveTintIndex((prev) => (prev + 1) % slideCount);
      } else {
        setActiveTintIndex((prev) => (prev - 1 + slideCount) % slideCount);
      }
    }
    touchStartX.current = null;
  };

  return (
    <Box sx={rootStyles}>
      {/* Large Featured Image / Illustration Canvas with Swipe & Tap-to-Zoom */}
      <Box
        sx={{ ...getMainCanvasStyles(currentBg), cursor: 'zoom-in' }}
        onClick={() => setZoomOpen(true)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        role="button"
        tabIndex={0}
        aria-label={`Inspect ${name || 'product'} image`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setZoomOpen(true);
          }
        }}
      >
        <Box sx={imageDropShadowStyles}>
          <SafeImage
            src={getOptimizedCloudinaryUrl(activeImage, 800)}
            alt={name || 'Product visual'}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            priority
            fallbackType={illustrationType}
            fallbackSize={220}
            fallbackColor={selectedShade?.hex}
            style={{ objectFit: 'contain' }}
          />
        </Box>

        <Box sx={zoomHintBadgeStyles} aria-hidden="true">
          <FullscreenIcon fontSize="small" />
        </Box>
      </Box>

      {/* Thumbnail Strip */}
      <Box className="no-scrollbar" sx={thumbnailStripStyles}>
        {Array.from({ length: slideCount }).map((_, idx) => {
          const isActive = idx === activeTintIndex;
          const thumbSrc = galleryImages[idx] || activeImage;
          const thumbBg = tintOptions[idx % tintOptions.length] || tintBg;
          return (
            <Box
              key={idx}
              onClick={() => setActiveTintIndex(idx)}
              sx={getThumbnailBoxStyles(thumbBg, isActive)}
            >
              {thumbSrc ? (
                <Box sx={thumbnailImageWrapperStyles}>
                  <SafeImage
                    src={getOptimizedCloudinaryUrl(thumbSrc, 200)}
                    alt={`${name || 'Product'} view ${idx + 1}`}
                    fill
                    sizes="80px"
                    fallbackType={illustrationType}
                    fallbackSize={idx === 0 ? 36 : 28}
                    fallbackColor={selectedShade?.hex}
                    style={{ objectFit: 'contain' }}
                  />
                </Box>
              ) : (
                <ProductIllustration
                  type={illustrationType}
                  size={idx === 0 ? 36 : 28}
                  color={selectedShade?.hex}
                />
              )}
            </Box>
          );
        })}
      </Box>

      {/* Lightbox Zoom Dialog */}
      <Dialog
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: 'hidden',
            backgroundColor: currentBg,
          },
        }}
      >
        <Box sx={{ position: 'relative', aspectRatio: '1 / 1', maxHeight: '80vh', width: '100%', p: { xs: 3, sm: 5 }, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <IconButton
            aria-label="Close zoomed image"
            onClick={() => setZoomOpen(false)}
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 3,
              backgroundColor: 'rgba(255,255,255,0.9)',
            }}
          >
            <CloseIcon />
          </IconButton>

          <SafeImage
            src={getOptimizedCloudinaryUrl(activeImage, 1200)}
            alt={name || 'Product zoom'}
            fill
            sizes="90vw"
            fallbackType={illustrationType}
            fallbackSize={280}
            fallbackColor={selectedShade?.hex}
            sx={illustrationFilterStyles}
            style={{ objectFit: 'contain' }}
          />
        </Box>
      </Dialog>
    </Box>
  );
});

