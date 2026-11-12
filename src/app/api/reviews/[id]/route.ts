import { NextResponse } from 'next/server';
import initialReviews from '@/data/reviews.json';
import { Review } from '@/types/user';

let reviews: Review[] = [...(initialReviews as Review[])];

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    const review = reviews.find((r) => r.id === id);

    if (!review) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 });
    }

    if (body.status) {
      review.status = body.status;
    }

    return NextResponse.json(review);
  } catch {
    return NextResponse.json({ error: 'Failed to update review' }, { status: 400 });
  }
}

