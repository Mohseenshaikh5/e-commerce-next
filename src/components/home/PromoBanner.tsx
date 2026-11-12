'use client';

import * as React from 'react';
import { Box, Typography, Button, Card, Chip, Tooltip } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import CheckIcon from '@mui/icons-material/Check';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const PromoBanner = React.memo(function PromoBanner() {
  const dispatch = useAppDispatch();
  const [copied, setCopied] = React.useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(siteConfig.welcomeOffer.code);
    setCopied(true);
    dispatch(
      showNotification({
        message: `Code ${siteConfig.welcomeOffer.code} copied to clipboard!`,
        severity: 'success',
      })
    );
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card
      sx={{
        my: { xs: 6, md: 8 },
        borderRadius: '28px',
        backgroundColor: 'primary.main', // #B5485D
        color: '#FFFFFF',
        border: 'none',
        p: { xs: 4, sm: 5, md: 6 },
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: { xs: 'flex-start', md: 'center' },
        justifyContent: 'space-between',
        gap: 3,
      }}
    >
      <Box sx={{ maxWidth: 520 }}>
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: 'rgba(255, 255, 255, 0.7)',
            display: 'block',
            mb: 1.5,
          }}
        >
          {siteConfig.welcomeOffer.badgeText}
        </Typography>

        <Typography
          variant="h3"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: { xs: '1.75rem', sm: '2.5rem' },
            fontWeight: 500,
            color: '#FFFFFF',
            mb: 1.5,
          }}
        >
          {siteConfig.welcomeOffer.headline}
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: 'rgba(255, 255, 255, 0.85)',
            fontSize: '1rem',
          }}
        >
          {siteConfig.welcomeOffer.subtext}
        </Typography>
      </Box>

      {/* Code Badge and Start Shopping button */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: 2,
        }}
      >
        <Tooltip title={copied ? 'Copied!' : 'Click to copy'} arrow>
          <Box
            onClick={handleCopyCode}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1.5,
              border: '2px dashed rgba(255, 255, 255, 0.65)',
              borderRadius: '16px',
              px: 3,
              py: 1.25,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: '#FFFFFF',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontFamily: 'monospace',
                fontWeight: 700,
                letterSpacing: '0.1em',
                color: '#FFFFFF',
              }}
            >
              [{siteConfig.welcomeOffer.code}]
            </Typography>
            {copied ? (
              <CheckIcon sx={{ fontSize: 18, color: '#FFFFFF' }} />
            ) : (
              <ContentCopyIcon sx={{ fontSize: 18, color: 'rgba(255,255,255,0.75)' }} />
            )}
          </Box>
        </Tooltip>

        <Button
          component={Link}
          href="/shop"
          prefetch={true}
          variant="contained"
          sx={{
            borderRadius: '999px',
            backgroundColor: '#FFFFFF',
            color: 'primary.main',
            fontWeight: 600,
            px: 4,
            py: 1.25,
            '&:hover': {
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
            },
          }}
        >
          Start shopping
        </Button>
      </Box>
    </Card>
  );
});

