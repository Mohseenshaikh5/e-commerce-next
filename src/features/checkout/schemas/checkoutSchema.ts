import { z } from 'zod';

export const contactFormSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  mobileNumber: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit mobile number'),
  whatsappUpdates: z.boolean().default(false),
});

export type ContactFormData = z.infer<typeof contactFormSchema>;

export const addressFormSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  pincode: z.string().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
  addressLine1: z.string().min(5, 'Address line 1 is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'Please select your state'),
  saveAddress: z.boolean().default(true),
});

export type AddressFormData = z.infer<typeof addressFormSchema>;

export const checkoutFormSchema = z.object({
  contact: contactFormSchema,
  shippingAddress: addressFormSchema,
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'cod'], {
    errorMap: () => ({ message: 'Please select a payment method' }),
  }),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;

