'use client';

import * as React from 'react';
import { Container } from '@mui/material';
import { PageContainerProps } from './PageContainer.types';
import * as styles from './PageContainer.styles';

export function PageContainer({
  children,
  maxWidth = 'lg',
  sx,
  ...props
}: PageContainerProps) {
  return (
    <Container
      maxWidth={maxWidth}
      sx={[
        styles.containerSx,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    >
      {children}
    </Container>
  );
}
