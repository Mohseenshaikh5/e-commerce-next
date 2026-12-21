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
import { selectAuthUser, useProtectedRoute } from '@/features/auth';
import {
  useCreateOrderMutation,
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
} from '@/store/api/ordersApi';
import { showNotification } from '@/features/ui/uiSlice';
import {
  checkoutFormSchema,
  CheckoutFormData,
} from '../schemas/checkoutSchema';
import { loadRazorpayScript } from '../utils/loadRazorpayScript';

export function useCheckout() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  useProtectedRoute('Please sign in to complete your checkout.');
  const items = useAppSelector(selectCartItems);
  const user = useAppSelector(selectAuthUser);
  const totals = useCartTotals();

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const [isGatewayModalActive, setIsGatewayModalActive] = React.useState(false);
  const [createOrder, { isLoading: isCreatingCodOrder }] = useCreateOrderMutation();
  const [createRazorpayOrder, { isLoading: isInitializingGateway }] =
    useCreateRazorpayOrderMutation();
  const [verifyRazorpayPayment, { isLoading: isVerifyingPayment }] =
    useVerifyRazorpayPaymentMutation();

  const isLoading =
    isCreatingCodOrder ||
    isInitializingGateway ||
    isVerifyingPayment ||
    isGatewayModalActive;

  const defaultAddress = user?.savedAddresses?.[0];

  const {
    control,
    handleSubmit,
    watch,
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

  const selectedPaymentMethod = watch('paymentMethod');

  const onSubmit = React.useCallback(
    async (data: CheckoutFormData) => {
      if (isLoading) return;
      if (items.length === 0) {
        dispatch(
          showNotification({
            message: 'Your bag is empty. Please add items before placing order.',
            severity: 'error',
          })
        );
        return;
      }

      const baseOrderInput = {
        customer: {
          fullName: data.shippingAddress.fullName,
          email: data.contact.email,
          phone: data.contact.mobileNumber,
          whatsappUpdates: data.contact.whatsappUpdates,
        },
        shippingAddress: data.shippingAddress,
        items,
        couponCode: totals.appliedCoupon || undefined,
      };

      // Flow 1: Cash on Delivery
      if (data.paymentMethod === 'cod') {
        try {
          const result = await createOrder({
            ...baseOrderInput,
            subtotal: totals.subtotal,
            discount: totals.discount,
            shippingFee: totals.shipping,
            codFee: totals.codFee,
            total: totals.total,
            paymentMethod: 'cod',
          }).unwrap();

          dispatch(clearCart());
          dispatch(
            showNotification({
              message: 'Order placed with Cash on Delivery!',
              severity: 'success',
            })
          );
          router.push(`/order-success/${encodeURIComponent(result.id)}`);
        } catch (err: unknown) {
          const errorObj = err as { data?: { error?: { message?: string } } };
          dispatch(
            showNotification({
              message:
                errorObj?.data?.error?.message ||
                'Failed to place order. Please review your bag and try again.',
              severity: 'error',
            })
          );
        }
        return;
      }

      // Flow 2: Razorpay (Strictly UPI & QR Scan Only)
      try {
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded || !window.Razorpay) {
          dispatch(
            showNotification({
              message:
                'Unable to load Razorpay UPI checkout. Please check your internet connection.',
              severity: 'error',
            })
          );
          return;
        }

        const gatewayOrder = await createRazorpayOrder(baseOrderInput).unwrap();

        setIsGatewayModalActive(true);
        const rzp = new window.Razorpay({
          key: gatewayOrder.keyId,
          amount: gatewayOrder.amountPaise,
          currency: gatewayOrder.currency,
          name: 'Glow & Co.',
          description: 'Beauty & Skincare Order (UPI / QR)',
          order_id: gatewayOrder.razorpayOrderId,
          prefill: {
            name: baseOrderInput.customer.fullName,
            email: baseOrderInput.customer.email,
            contact: baseOrderInput.customer.phone,
          },
          theme: {
            color: '#C07080',
          },
          config: {
            display: {
              blocks: {
                upi: {
                  name: 'Pay via UPI ID, Apps or QR Code',
                  instruments: [{ method: 'upi' }],
                },
              },
              sequence: ['block.upi'],
              preferences: {
                show_default_blocks: false,
              },
            },
          },
          modal: {
            backdropclose: false,
            escape: true,
            ondismiss: () => {
              setIsGatewayModalActive(false);
              dispatch(
                showNotification({
                  message: 'UPI payment was cancelled. Your bag is saved.',
                  severity: 'info',
                })
              );
            },
          },
          handler: async (response) => {
            try {
              const verifyResult = await verifyRazorpayPayment({
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                orderInput: baseOrderInput,
              }).unwrap();

              setIsGatewayModalActive(false);

              if (verifyResult.pendingCapture || !verifyResult.order) {
                dispatch(
                  showNotification({
                    message:
                      verifyResult.message ||
                      'Your UPI payment is authorized and awaiting final bank capture. Your order will auto-confirm once captured.',
                    severity: 'info',
                  })
                );
                router.push('/account');
                return;
              }

              dispatch(clearCart());
              dispatch(
                showNotification({
                  message: 'UPI payment verified & order confirmed!',
                  severity: 'success',
                })
              );
              router.push(
                `/order-success/${encodeURIComponent(verifyResult.order.id)}`
              );
            } catch (verifyErr: unknown) {
              setIsGatewayModalActive(false);
              const errObj = verifyErr as {
                data?: { error?: { message?: string } };
              };
              dispatch(
                showNotification({
                  message:
                    errObj?.data?.error?.message ||
                    'Payment verification failed. Contact support with your UPI reference.',
                  severity: 'error',
                })
              );
            }
          },
        });

        rzp.on('payment.failed', (failureRes) => {
          setIsGatewayModalActive(false);
          dispatch(
            showNotification({
              message:
                failureRes?.error?.description ||
                'UPI payment failed. You can retry or choose Cash on Delivery.',
              severity: 'error',
            })
          );
        });

        rzp.open();
      } catch (err: unknown) {
        setIsGatewayModalActive(false);
        const errorObj = err as { data?: { error?: { message?: string } } };
        dispatch(
          showNotification({
            message:
              errorObj?.data?.error?.message ||
              'Could not start Razorpay UPI checkout. Please try again.',
            severity: 'error',
          })
        );
      }
    },
    [
      isLoading,
      items,
      totals.appliedCoupon,
      totals.subtotal,
      totals.discount,
      totals.shipping,
      totals.codFee,
      totals.total,
      createOrder,
      createRazorpayOrder,
      verifyRazorpayPayment,
      dispatch,
      router,
    ]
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
    selectedPaymentMethod,
    isLoading,
    isVerifyingPayment,
    mounted,
    handleUpdateQuantity,
    handleRemoveItem,
  };
}
