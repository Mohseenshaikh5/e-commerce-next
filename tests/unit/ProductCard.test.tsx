import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '@/theme/theme';
import { makeStore } from '@/store';
import { ProductCard } from '@/components/product/ProductCard';
import { Product } from '@/types/product';

const mockProduct: Product = {
  id: 'prod-test-1',
  slug: 'test-serum',
  name: 'Hydrating Glow Serum',
  category: 'Skincare',
  categorySlug: 'skincare',
  subtitle: '30 ml',
  price: 599,
  originalPrice: 799,
  discountPercent: 25,
  description: 'Test hydrating serum description.',
  rating: 4.8,
  reviewCount: 42,
  badge: 'Bestseller',
  tintBg: '#F3E1DC',
  illustrationType: 'serum',
  concerns: ['Dryness'],
  skinTypes: ['Dry'],
  inStock: true,
  stockCount: 15,
  onOffer: true,
};

describe('ProductCard Component', () => {
  it('renders product details and badge correctly', () => {
    const store = makeStore();

    const { getByText } = render(
      <Provider store={store}>
        <ThemeProvider theme={theme}>
          <ProductCard product={mockProduct} />
        </ThemeProvider>
      </Provider>
    );

    expect(getByText('Hydrating Glow Serum')).toBeInTheDocument();
    expect(getByText('30 ml')).toBeInTheDocument();
    expect(getByText('Bestseller')).toBeInTheDocument();
    expect(getByText('Add to bag')).toBeInTheDocument();
  });
});

