import { NextResponse } from 'next/server';
import initialReviews from '@/data/reviews.json';
import { Review } from '@/types/user';

let reviews: Review[] = [...(initialReviews as Review[])];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get('productId');
  const status = searchParams.get('status');

  let filtered = [...reviews];

  if (productId) {
    filtered = filtered.filter((r) => r.productId === productId);
  }

  if (status) {
    filtered = filtered.filter((r) => r.status === status);
  }

  return NextResponse.json(filtered);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      productId: body.productId,
      productName: body.productName || 'Beauty Product',
      reviewerName: body.reviewerName,
      rating: body.rating,
      title: body.title,
      comment: body.comment,
      date: new Date().toISOString().split('T')[0],
      verifiedBuyer: true,
      status: 'pending', // pending admin moderation
    };

    reviews.unshift(newReview);
    return NextResponse.json(newReview, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 400 });
  }
}

