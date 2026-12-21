'use client';

import { PageContainer, Loader } from '@/components/common';

export default function Loading() {
  return (
    <PageContainer>
      <Loader minHeight="55vh" size={40} showLabel label="Loading beauty essentials..." />
    </PageContainer>
  );
}
