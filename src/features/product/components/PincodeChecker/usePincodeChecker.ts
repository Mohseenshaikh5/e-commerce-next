'use client';

import * as React from 'react';
import { isValidPincode, getEstimatedDeliveryDate } from '@/lib/utils';
import { PincodeStatus } from './PincodeChecker.types';

export function usePincodeChecker() {
  const [pincode, setPincode] = React.useState('');
  const [status, setStatus] = React.useState<PincodeStatus>({ checked: false });
  const [loading, setLoading] = React.useState(false);

  const handlePincodeChange = (value: string) => {
    setPincode(value.replace(/\D/g, '').slice(0, 6));
    if (status.checked) {
      setStatus({ checked: false });
    }
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const valid = isValidPincode(pincode);
      if (valid) {
        const est = getEstimatedDeliveryDate(pincode);
        setStatus({
          checked: true,
          valid: true,
          deliveryDateStr: est.deliveryDateStr,
          isCodAvailable: est.isCodAvailable,
        });
      } else {
        setStatus({
          checked: true,
          valid: false,
        });
      }
    }, 400);
  };

  return {
    pincode,
    status,
    loading,
    handlePincodeChange,
    handleCheck,
  };
}

