import type React from 'react';
import type { SxProps, Theme } from '@mui/material';
import type { ProductIllustrationType } from '@/types/product';

export interface SafeImageProps {
  src?: string | null;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  style?: React.CSSProperties;
  fallbackType?: ProductIllustrationType | string;
  fallbackSize?: number | string;
  fallbackColor?: string;
  sx?: SxProps<Theme>;
}
