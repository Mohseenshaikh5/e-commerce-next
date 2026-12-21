'use client';

import * as React from 'react';
import Link from 'next/link';
import { Box, Container, Typography } from '@mui/material';
import { siteConfig } from '@/config/site';
import { RegisterForm } from '../RegisterForm';
import { RegisterViewProps } from './RegisterView.types';
import {
  brandTitleSx,
  headerBoxSx,
  registerContainerSx,
  subtitleSx,
} from './RegisterView.styles';

export const RegisterView = React.memo(function RegisterView({
  sx,
}: RegisterViewProps) {
  return (
    <Container
      maxWidth="sm"
      sx={[registerContainerSx, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Box sx={headerBoxSx}>
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Typography variant="h3" sx={brandTitleSx}>
            {siteConfig.name}
          </Typography>
        </Link>
        <Typography variant="body2" sx={subtitleSx}>
          Create your personal beauty account
        </Typography>
      </Box>

      <RegisterForm />
    </Container>
  );
});
