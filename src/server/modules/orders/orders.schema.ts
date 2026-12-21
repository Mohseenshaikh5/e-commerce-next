import 'server-only';
import { z } from 'zod';

export const createOrderSchema = z.object({
  customer: z.object({
    fullName: z.string().trim().min(2, 'Full name is required').max(120),
    email: z.string().trim().email('Valid email is required'),
    phone: z
      .string()
      .trim()
      .min(8, 'Valid phone number is required')
      .max(20)
      .refine((val) => val.replace(/\D/g, '').length >= 10, 'Enter a valid 10-digit phone number'),
    whatsappUpdates: z.boolean().optional(),
  }),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, 'Recipient name is required').max(120),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Enter a valid 6-digit pincode'),
    addressLine1: z.string().trim().min(3, 'Street address is required').max(250),
    addressLine2: z.string().trim().max(250).optional(),
    city: z.string().trim().min(2, 'City is required').max(100),
    state: z.string().trim().min(2, 'State is required').max(100),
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
