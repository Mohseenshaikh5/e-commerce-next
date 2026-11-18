'use client';

import * as React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';
import { SectionHeaderProps } from './SectionHeader.types';
import {
  getRootStyles,
  titleStyles,
  subtitleStyles,
  actionButtonStyles,
} from './SectionHeader.styles';

export const SectionHeader = React.memo(function SectionHeader({
  title,
  subtitle,
  actionText,
  actionHref,
  align = 'left',
}: SectionHeaderProps) {
  return (
    <Box sx={getRootStyles(align)}>
      <Box>
        <Typography variant="h3" component="h2" sx={titleStyles}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body1" sx={subtitleStyles}>
            {subtitle}
          </Typography>
        )}
      </Box>

      {actionText && actionHref && (
        <Button
          component={Link}
          href={actionHref}
          prefetch={true}
          sx={actionButtonStyles}
        >
          {actionText}
        </Button>
      )}
    </Box>
  );
});

