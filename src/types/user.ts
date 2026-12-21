export interface User {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
  savedAddresses?: Array<{
    id: string;
    fullName: string;
    pincode: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    isDefault?: boolean;
  }>;
}

export interface Review {
  id: string;
  productId: string;
  productName: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verifiedBuyer: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

export interface Coupon {
  code: string;
  discountPercent: number;
  maxDiscount?: number;
  minOrderAmount?: number;
  description: string;
  expiresAt?: string;
  isActive: boolean;
}

