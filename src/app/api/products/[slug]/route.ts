import { NextResponse } from 'next/server';
import productsData from '@/data/products.json';
import { Product } from '@/types/product';

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;
  const products: Product[] = productsData as Product[];
  const product = products.find(
    (p) => p.slug === slug || p.id === slug
  );

  if (!product) {
    return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  }

  return NextResponse.json(product);
}

