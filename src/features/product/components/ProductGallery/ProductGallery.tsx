'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import Image from 'next/image';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { ProductGalleryProps } from './ProductGallery.types';
import { useProductGallery } from './useProductGallery';
import {
  rootStyles,
  getMainCanvasStyles,
  imageDropShadowStyles,
  illustrationFilterStyles,
  thumbnailStripStyles,
  getThumbnailBoxStyles,
  thumbnailImageWrapperStyles,
} from './ProductGallery.styles';

export const ProductGallery = React.memo(function ProductGallery({
  illustrationType,
  tintBg,
  image,
  name,
  selectedShade,
}: ProductGalleryProps) {
  const { tintOptions, activeTintIndex, setActiveTintIndex } = useProductGallery(tintBg);

  const currentBg = tintOptions[activeTintIndex] || tintBg;

  return (
    <Box sx={rootStyles}>
      {/* Large Featured Image / Illustration Canvas */}
      <Box sx={getMainCanvasStyles(currentBg)}>
        {image ? (
          <Box sx={imageDropShadowStyles}>
            <Image
              src={image}
              alt={name || 'Product visual'}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ objectFit: 'contain' }}
              priority
            />
          </Box>
        ) : (
          <ProductIllustration
            type={illustrationType}
            size={240}
            color={selectedShade?.hex}
            sx={illustrationFilterStyles}
          />
        )}
      </Box>

      {/* Thumbnail Strip */}
      <Box sx={thumbnailStripStyles}>
        {tintOptions.map((tint, idx) => {
          const isActive = idx === activeTintIndex;
          return (
            <Box
              key={idx}
              onClick={() => setActiveTintIndex(idx)}
              sx={getThumbnailBoxStyles(tint, isActive)}
            >
              {image ? (
                <Box sx={thumbnailImageWrapperStyles}>
                  <Image
                    src={image}
                    alt=""
                    fill
                    sizes="80px"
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
    </Box>
  );
});

