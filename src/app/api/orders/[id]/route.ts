import { NextResponse } from 'next/server';
import initialOrders from '@/data/orders.json';
import { Order } from '@/types/order';

let orders: Order[] = [...(initialOrders as Order[])];

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const decodedId = decodeURIComponent(params.id);
  const order = orders.find(
    (o) => o.id.toLowerCase() === decodedId.toLowerCase()
  );

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  return NextResponse.json(order);
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const decodedId = decodeURIComponent(params.id);
    const body = await request.json();
    const order = orders.find(
      (o) => o.id.toLowerCase() === decodedId.toLowerCase()
    );

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (body.status) {
      order.status = body.status;
    }

    return NextResponse.json(order);
  } catch {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 400 });
  }
}

