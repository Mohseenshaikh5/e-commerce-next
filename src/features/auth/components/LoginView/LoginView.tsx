'use client';

import * as React from 'react';
import { Box, Container, Typography } from '@mui/material';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { LoginForm } from '../LoginForm';
import { LoginViewProps } from './LoginView.types';
import {
  loginContainerSx,
  headerBoxSx,
  brandTitleSx,
  subtitleSx,
} from './LoginView.styles';

export const LoginView = React.memo(function LoginView({
  sx,
}: LoginViewProps) {
  return (
    <Container
      maxWidth="xs"
      sx={[loginContainerSx, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Box sx={headerBoxSx}>
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Typography variant="h3" sx={brandTitleSx}>
            {siteConfig.name}
          </Typography>
        </Link>
        <Typography variant="body2" sx={subtitleSx}>
          Sign in to your beauty profile
        </Typography>
      </Box>

      <LoginForm />
    </Container>
  );
});

