import { SortOption } from '@/types/product';

export const SHOP_CATEGORIES = [
  'Serums',
  'Moisturisers',
  'Cleansers',
  'Sunscreen',
  'Lip and face makeup',
] as const;

export interface SortSelectOption {
  label: string;
  value: SortOption;
}

export const SORT_OPTIONS: SortSelectOption[] = [
  { label: 'Popularity', value: 'popularity' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Customer Rating', value: 'rating' },
  { label: 'Newest', value: 'newest' },
];
