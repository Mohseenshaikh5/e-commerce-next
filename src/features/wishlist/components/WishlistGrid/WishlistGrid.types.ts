import { SxProps, Theme } from '@mui/material';
import { Product } from '@/types/product';

export interface WishlistGridProps {
  items: Product[];
  sx?: SxProps<Theme>;
}

