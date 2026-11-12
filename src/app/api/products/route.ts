import { NextResponse } from 'next/server';
import productsData from '@/data/products.json';
import { Product } from '@/types/product';

let products: Product[] = [...(productsData as Product[])];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  let filtered = [...products];

  // Category filter
  const categoryParam = searchParams.get('category');
  if (categoryParam) {
    const cats = categoryParam.toLowerCase().split(',');
    filtered = filtered.filter((p) =>
      cats.includes(p.category.toLowerCase()) || cats.includes(p.categorySlug.toLowerCase())
    );
  }

  // Concerns filter
  const concernsParam = searchParams.get('concerns');
  if (concernsParam) {
    const cons = concernsParam.toLowerCase().split(',');
    filtered = filtered.filter((p) =>
      p.concerns.some((c) => cons.includes(c.toLowerCase()))
    );
  }

  // Skin types filter
  const skinTypesParam = searchParams.get('skinTypes');
  if (skinTypesParam) {
    const types = skinTypesParam.toLowerCase().split(',');
    filtered = filtered.filter((p) =>
      p.skinTypes.some((t) => types.includes(t.toLowerCase()))
    );
  }

  // Price filters
  const minPrice = searchParams.get('minPrice');
  if (minPrice) {
    filtered = filtered.filter((p) => p.price >= Number(minPrice));
  }
  const maxPrice = searchParams.get('maxPrice');
  if (maxPrice) {
    filtered = filtered.filter((p) => p.price <= Number(maxPrice));
  }

  // Rating filter
  const rating = searchParams.get('rating');
  if (rating) {
    filtered = filtered.filter((p) => p.rating >= Number(rating));
  }

  // In stock only
  const inStockOnly = searchParams.get('inStockOnly');
  if (inStockOnly === 'true') {
    filtered = filtered.filter((p) => p.inStock && p.stockCount > 0);
  }

  // On offer
  const onOfferOnly = searchParams.get('onOfferOnly');
  if (onOfferOnly === 'true') {
    filtered = filtered.filter((p) => p.onOffer || (p.originalPrice && p.originalPrice > p.price));
  }

  // Search keyword
  const search = searchParams.get('search');
  if (search) {
    const s = search.toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        p.category.toLowerCase().includes(s) ||
        p.subtitle.toLowerCase().includes(s) ||
        p.description.toLowerCase().includes(s) ||
        p.concerns.some((c) => c.toLowerCase().includes(s))
    );
  }

  // Sort
  const sort = searchParams.get('sort') || 'popularity';
  if (sort === 'price-asc') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    filtered.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    filtered.sort((a, b) => b.rating - a.rating);
  } else if (sort === 'newest') {
    filtered.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
  }

  return NextResponse.json({
    items: filtered,
    total: filtered.length,
    hasMore: false,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newProduct: Product = {
      ...body,
      id: `prod-${Date.now()}`,
    };
    products.unshift(newProduct);
    return NextResponse.json(newProduct, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 400 });
  }
}

