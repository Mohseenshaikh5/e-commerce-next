'use client';

import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Typography from '@mui/material/Typography';
import { LoaderProps } from './Loader.types';

/**
 * Reusable accessible loading indicator for inline controls and async sections.
 */
export function Loader({
  label = 'Loading...',
  showLabel = false,
  size,
  color,
  inline = false,
  minHeight,
  sx,
}: LoaderProps) {
  const resolvedSize = size ?? (inline ? 16 : 28);
  const resolvedColor = color ?? (inline ? 'inherit' : 'primary');

  if (inline) {
    return (
      <Box
        component="span"
        role="status"
        aria-label={label}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: showLabel ? 1 : 0,
          lineHeight: 0,
          ...sx,
        }}
      >
        <CircularProgress size={resolvedSize} color={resolvedColor} thickness={4} />
        {showLabel && (
          <Typography variant="body2" color="text.secondary" component="span">
            {label}
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box
      role="status"
      aria-label={label}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        py: minHeight ? 0 : 4,
        minHeight,
        width: '100%',
        ...sx,
      }}
    >
      <CircularProgress size={resolvedSize} color={resolvedColor} thickness={3.8} />
      {showLabel && (
        <Typography variant="body2" color="text.secondary">
          {label}
        </Typography>
      )}
    </Box>
  );
}
