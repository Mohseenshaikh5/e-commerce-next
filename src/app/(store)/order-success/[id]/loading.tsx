'use client';

import Container from '@mui/material/Container';
import { OrderDetailSkeleton } from '@/components/common';

export default function OrderSuccessLoading() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 6, md: 9 } }}>
      <OrderDetailSkeleton />
    </Container>
  );
}
