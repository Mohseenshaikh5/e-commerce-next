import { BoxProps } from '@mui/material';
import { ProductIllustrationType } from '@/types/product';

export interface ProductIllustrationProps extends BoxProps {
  type: ProductIllustrationType | string;
  size?: number | string;
  color?: string;
  image?: string;
  alt?: string;
}

