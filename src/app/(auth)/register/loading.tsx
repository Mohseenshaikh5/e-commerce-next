'use client';

import { Loader } from '@/components/common';

export default function RegisterLoading() {
  return <Loader minHeight="60vh" size={36} showLabel label="Loading registration..." />;
}
