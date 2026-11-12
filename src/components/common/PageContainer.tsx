'use client';

import * as React from 'react';
import { Container, ContainerProps } from '@mui/material';

export function PageContainer({
  children,
  maxWidth = 'lg',
  sx,
  ...props
}: ContainerProps) {
  return (
    <Container
      maxWidth={maxWidth}
      sx={{
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 3, md: 5 },
        ...sx,
      }}
      {...props}
    >
      {children}
    </Container>
  );
}

