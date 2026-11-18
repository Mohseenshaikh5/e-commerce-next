'use client';

import * as React from 'react';
import { Breadcrumbs as MuiBreadcrumbs, Typography, Box } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import Link from 'next/link';
import { BreadcrumbsProps } from './Breadcrumbs.types';
import * as styles from './Breadcrumbs.styles';

export const Breadcrumbs = React.memo(function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <Box sx={styles.containerSx}>
      <MuiBreadcrumbs
        separator={<NavigateNextIcon sx={styles.separatorSx} />}
        aria-label="breadcrumb"
      >
        <Link href="/" prefetch={true} style={styles.linkStyle}>
          <Typography variant="body2" sx={styles.linkTextSx}>
            Home
          </Typography>
        </Link>

        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          if (isLast || !item.href) {
            return (
              <Typography key={item.label} variant="body2" sx={styles.activeTextSx}>
                {item.label}
              </Typography>
            );
          }

          return (
            <Link key={item.label} href={item.href} prefetch={true} style={styles.linkStyle}>
              <Typography variant="body2" sx={styles.linkTextSx}>
                {item.label}
              </Typography>
            </Link>
          );
        })}
      </MuiBreadcrumbs>
    </Box>
  );
});

