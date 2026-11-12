import { NextResponse } from 'next/server';
import initialOrders from '@/data/orders.json';
import { Order } from '@/types/order';

let orders: Order[] = [...(initialOrders as Order[])];

export async function GET() {
  return NextResponse.json(orders);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const newId = `#GL-${Math.floor(1043 + Math.random() * 900)}`;

    const newOrder: Order = {
      id: newId,
      customer: body.customer,
      shippingAddress: body.shippingAddress,
      items: body.items,
      itemCount: body.items.reduce((acc: number, it: any) => acc + (it.quantity || 1), 0),
      subtotal: body.subtotal,
      discount: body.discount || 0,
      shippingFee: body.shippingFee || 0,
      codFee: body.codFee || 0,
      total: body.total,
      paymentMethod: body.paymentMethod,
      paymentMethodDisplay:
        body.paymentMethod === 'upi'
          ? 'UPI'
          : body.paymentMethod === 'card'
          ? 'Card'
          : body.paymentMethod === 'netbanking'
          ? 'Net banking'
          : 'Cash on delivery',
      status: 'Pending',
      createdAt: new Date().toISOString(),
      estimatedDelivery: 'Within 3–5 business days',
    };

    orders.unshift(newOrder);

    return NextResponse.json(newOrder, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 400 });
  }
}

