import { z } from 'zod';

export {
  contactFormSchema,
  type ContactFormData,
  addressFormSchema,
  type AddressFormData,
  checkoutFormSchema,
  type CheckoutFormData,
} from '@/features/checkout/schemas/checkoutSchema';

export const reviewFormSchema = z.object({
  reviewerName: z.string().min(2, 'Name is required'),
  rating: z.number().min(1, 'Please select a rating').max(5),
  title: z.string().min(3, 'Review title must be at least 3 characters'),
  comment: z.string().min(10, 'Review comment must be at least 10 characters'),
});

export type ReviewFormData = z.infer<typeof reviewFormSchema>;

export {
  loginFormSchema,
  type LoginFormData,
} from '@/features/auth/schemas/loginSchema';

export {
  adminProductSchema,
  type AdminProductFormData,
  adminCouponSchema,
  type AdminCouponFormData,
} from '@/features/admin/schemas/adminSchemas';

