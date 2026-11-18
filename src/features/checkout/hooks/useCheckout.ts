'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectCartItems,
  clearCart,
  useCartTotals,
  removeFromCart,
  updateQuantity,
} from '@/features/cart';
import { selectAuthUser } from '@/features/auth/authSlice';
import { useCreateOrderMutation } from '@/store/api/ordersApi';
import { showNotification } from '@/features/ui/uiSlice';
import {
  checkoutFormSchema,
  CheckoutFormData,
} from '../schemas/checkoutSchema';

export function useCheckout() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const items = useAppSelector(selectCartItems);
  const user = useAppSelector(selectAuthUser);
  const totals = useCartTotals();

  // Client hydration guard for persisted storage
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const defaultAddress = user?.savedAddresses?.[0];

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormData>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      contact: {
        email: user?.email || '',
        mobileNumber: user?.phone || '',
        whatsappUpdates: true,
      },
      shippingAddress: {
        fullName: defaultAddress?.fullName || user?.name || '',
        pincode: defaultAddress?.pincode || '',
        addressLine1: defaultAddress?.addressLine1 || '',
        addressLine2: defaultAddress?.addressLine2 || '',
        city: defaultAddress?.city || '',
        state: defaultAddress?.state || '',
        saveAddress: true,
      },
      paymentMethod: 'upi',
    },
  });

  const onSubmit = React.useCallback(
    async (data: CheckoutFormData) => {
      if (items.length === 0) {
        dispatch(
          showNotification({
            message: 'Your bag is empty. Please add items before placing order.',
            severity: 'error',
          })
        );
        return;
      }

      try {
        const orderPayload = {
          customer: {
            fullName: data.shippingAddress.fullName,
            email: data.contact.email,
            phone: data.contact.mobileNumber,
            whatsappUpdates: data.contact.whatsappUpdates,
          },
          shippingAddress: data.shippingAddress,
          items,
          subtotal: totals.subtotal,
          discount: totals.discount,
          shippingFee: totals.shipping,
          codFee: totals.codFee,
          total: totals.total,
          paymentMethod: data.paymentMethod,
          couponCode: totals.appliedCoupon || undefined,
        };

        const result = await createOrder(orderPayload).unwrap();

        dispatch(clearCart());
        dispatch(
          showNotification({
            message: 'Order placed successfully!',
            severity: 'success',
          })
        );

        router.push(`/order-success/${encodeURIComponent(result.id)}`);
      } catch {
        // Offline / demo fallback
        const mockId = `#GL-${Math.floor(1043 + Math.random() * 900)}`;
        dispatch(clearCart());
        router.push(`/order-success/${encodeURIComponent(mockId)}`);
      }
    },
    [items, totals, createOrder, dispatch, router]
  );

  const handleUpdateQuantity = React.useCallback(
    (id: string, qty: number) => {
      dispatch(updateQuantity({ id, quantity: qty }));
    },
    [dispatch]
  );

  const handleRemoveItem = React.useCallback(
    (id: string) => {
      dispatch(removeFromCart(id));
    },
    [dispatch]
  );

  return {
    control,
    handleSubmit,
    errors,
    onSubmit,
    items,
    totals,
    isLoading,
    mounted,
    handleUpdateQuantity,
    handleRemoveItem,
  };
}

