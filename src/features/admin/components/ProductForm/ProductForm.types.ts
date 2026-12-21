import { SxProps, Theme } from '@mui/material';
import { Product } from '@/types/product';

export interface ProductFormProps {
  mode?: 'create' | 'edit';
  initialProduct?: Product;
  onSuccess?: () => void;
  sx?: SxProps<Theme>;
}
