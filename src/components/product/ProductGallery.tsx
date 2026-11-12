'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { ProductIllustrationType, Shade } from '@/types/product';

interface ProductGalleryProps {
  illustrationType: ProductIllustrationType;
  tintBg: string;
  shades?: Shade[];
  selectedShade?: Shade;
  onSelectShade?: (shade: Shade) => void;
}

export const ProductGallery = React.memo(function ProductGallery({
  illustrationType,
  tintBg,
  shades,
  selectedShade,
  onSelectShade,
}: ProductGalleryProps) {
  // Demo gallery thumbnails: different tints and shade views
  const tintOptions = React.useMemo(
    () => [tintBg, '#EFE3D2', '#E5E7DC', '#F0DDE0'],
    [tintBg]
  );
  const [activeTintIndex, setActiveTintIndex] = React.useState(0);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Large Featured Image / Illustration Canvas */}
      <Box
        sx={{
          width: '100%',
          aspectRatio: '1 / 1',
          borderRadius: { xs: 4, md: 5 },
          backgroundColor: tintOptions[activeTintIndex] || tintBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 4, sm: 6 },
          transition: 'background-color 0.3s ease',
        }}
      >
        <ProductIllustration
          type={illustrationType}
          size={240}
          color={selectedShade?.hex}
          sx={{
            filter: 'drop-shadow(0 16px 32px rgba(42, 30, 30, 0.12))',
          }}
        />
      </Box>

      {/* Thumbnail Strip (Page 6 visual reference) */}
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          mt: 2.5,
          overflowX: 'auto',
          pb: 1,
        }}
      >
        {tintOptions.map((tint, idx) => {
          const isActive = idx === activeTintIndex;
          return (
            <Box
              key={idx}
              onClick={() => setActiveTintIndex(idx)}
              sx={{
                width: { xs: 60, sm: 76 },
                height: { xs: 60, sm: 76 },
                borderRadius: 3,
                backgroundColor: tint,
                border: '2px solid',
                borderColor: isActive ? 'text.primary' : 'transparent',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                p: 1,
                flexShrink: 0,
                transition: 'border-color 0.2s ease, transform 0.2s ease',
                '&:hover': {
                  transform: 'scale(1.04)',
                },
              }}
            >
              <ProductIllustration
                type={illustrationType}
                size={idx === 0 ? 36 : 28}
                color={selectedShade?.hex}
              />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
});

