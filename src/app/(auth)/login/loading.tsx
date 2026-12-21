'use client';

import { Loader } from '@/components/common';

export default function LoginLoading() {
  return <Loader minHeight="60vh" size={36} showLabel label="Loading sign in..." />;
}
