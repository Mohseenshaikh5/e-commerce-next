import { ProductIllustrationType, Shade } from '@/types/product';

export interface ProductGalleryProps {
  illustrationType: ProductIllustrationType;
  tintBg: string;
  image?: string;
  name?: string;
  shades?: Shade[];
  selectedShade?: Shade;
  onSelectShade?: (shade: Shade) => void;
}

