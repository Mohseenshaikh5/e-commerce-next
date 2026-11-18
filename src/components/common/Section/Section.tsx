'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import { SectionProps } from './Section.types';
import * as styles from './Section.styles';

export function Section({ children, sx, ...props }: SectionProps) {
  return (
    <Box
      component="section"
      sx={[
        styles.sectionSx,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    >
      {children}
    </Box>
  );
}
