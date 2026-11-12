'use client';

import * as React from 'react';
import { Breadcrumbs as MuiBreadcrumbs, Typography, Box } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

export const Breadcrumbs = React.memo(function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <Box sx={{ mb: 3 }}>
      <MuiBreadcrumbs
        separator={<NavigateNextIcon sx={{ fontSize: 16, color: 'text.secondary' }} />}
        aria-label="breadcrumb"
      >
        <Link href="/" prefetch={true} style={{ textDecoration: 'none', color: 'inherit' }}>
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              '&:hover': { color: 'primary.main', textDecoration: 'underline' },
            }}
          >
            Home
          </Typography>
        </Link>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          if (isLast || !item.href) {
            return (
              <Typography
                key={item.label}
                variant="body2"
                sx={{
                  color: 'text.primary',
                  fontWeight: 500,
                }}
              >
                {item.label}
              </Typography>
            );
          }

          return (
            <Link
              key={item.label}
              href={item.href}
              prefetch={true}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  '&:hover': { color: 'primary.main', textDecoration: 'underline' },
                }}
              >
                {item.label}
              </Typography>
            </Link>
          );
        })}
      </MuiBreadcrumbs>
    </Box>
  );
});

