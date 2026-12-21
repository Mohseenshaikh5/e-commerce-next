import 'server-only';
import { z } from 'zod';

export const createOrderSchema = z.object({
  customer: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8),
    whatsappUpdates: z.boolean().optional(),
  }),
  shippingAddress: z.object({
    fullName: z.string().min(2),
    pincode: z.string().min(4),
    addressLine1: z.string().min(3),
    addressLine2: z.string().optional(),
    city: z.string().min(2),
    state: z.string().min(2),
    saveAddress: z.boolean().optional(),
  }),
  items: z
    .array(
      z.object({
        id: z.string().optional(),
        productId: z.string().min(1),
        slug: z.string().optional(),
        quantity: z.coerce.number().int().min(1),
        shade: z
          .object({
            id: z.string().optional(),
            name: z.string().optional(),
            hex: z.string().optional(),
          })
          .optional(),
      })
    )
    .min(1, 'Order must contain at least one item'),
  paymentMethod: z.enum(['upi', 'cod']),
  couponCode: z.string().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'Pending',
    'Shipped',
    'Delivered',
    'Cancelled',
    'PLACED',
    'CONFIRMED',
    'PACKED',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
    'RETURNED',
  ]),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
