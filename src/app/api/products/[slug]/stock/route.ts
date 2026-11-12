import { NextResponse } from 'next/server';
import productsData from '@/data/products.json';
import { Product } from '@/types/product';

export async function PATCH(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const body = await request.json();
    const products: Product[] = productsData as Product[];
    const product = products.find((p) => p.slug === slug || p.id === slug);

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (body.stockCount !== undefined) {
      product.stockCount = body.stockCount;
      product.inStock = body.stockCount > 0;
    }

    return NextResponse.json(product);
  } catch {
    return NextResponse.json({ error: 'Failed to update stock' }, { status: 400 });
  }
}

