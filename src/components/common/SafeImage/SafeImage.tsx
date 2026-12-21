'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Box from '@mui/material/Box';
import { ProductIllustration } from '../ProductIllustration';
import type { SafeImageProps } from './SafeImage.types';

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  style,
  fallbackType = 'serum',
  fallbackSize = 84,
  fallbackColor = '#C07080',
  sx,
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setHasError(false);
    setIsLoaded(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <Box
        sx={[
          {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: fill ? '100%' : width,
            height: fill ? '100%' : height,
            position: fill ? 'absolute' : 'relative',
            inset: fill ? 0 : undefined,
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
      >
        <ProductIllustration type={fallbackType} size={fallbackSize} color={fallbackColor} />
      </Box>
    );
  }

  return (
    <Box
      sx={[
        {
          position: fill ? 'absolute' : 'relative',
          inset: fill ? 0 : undefined,
          width: fill ? '100%' : width,
          height: fill ? '100%' : height,
          overflow: 'hidden',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      <Image
        src={src}
        alt={alt}
        fill={fill}
        width={!fill ? width : undefined}
        height={!fill ? height : undefined}
        sizes={sizes}
        priority={priority}
        loading={priority ? undefined : 'lazy'}
        onError={() => setHasError(true)}
        onLoad={() => setIsLoaded(true)}
        style={{
          objectFit: 'cover',
          opacity: isLoaded ? 1 : 0.85,
          transition: 'opacity 0.2s ease-in-out',
          ...style,
        }}
      />
    </Box>
  );
};
