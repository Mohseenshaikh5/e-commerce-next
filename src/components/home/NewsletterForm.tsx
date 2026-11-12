'use client';

import * as React from 'react';
import { Box, Typography, TextField, Button, Alert } from '@mui/material';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { siteConfig } from '@/config/site';

export const NewsletterForm = React.memo(function NewsletterForm() {
  const dispatch = useAppDispatch();
  const [email, setEmail] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setSubmitted(true);
    dispatch(
      showNotification({
        message: 'Welcome to the Glow list! Check your inbox for updates.',
        severity: 'success',
      })
    );
    setEmail('');
  };

  return (
    <Box
      sx={{
        py: { xs: 6, md: 8 },
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        alignItems: { xs: 'flex-start', md: 'center' },
        justifyContent: 'space-between',
        gap: 3,
        borderTop: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={{ maxWidth: 460 }}>
        <Typography
          variant="h3"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: { xs: '1.75rem', sm: '2.25rem' },
            fontWeight: 500,
            color: 'text.primary',
            mb: 1,
          }}
        >
          Join the {siteConfig.name} list
        </Typography>

        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          New launches, restocks and offers. Unsubscribe any time.
        </Typography>
      </Box>

      {/* Subscription Input Form */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          width: { xs: '100%', md: 'auto' },
          maxWidth: 480,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: { xs: 'stretch', md: 'flex-end' },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            width: '100%',
            gap: 1.5,
          }}
        >
          <TextField
            placeholder="Your email address"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError('');
            }}
            size="small"
            fullWidth
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '999px',
                backgroundColor: '#FFFFFF',
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            color="secondary"
            sx={{
              borderRadius: '999px',
              px: 3.5,
              py: 1,
              backgroundColor: '#2A1E1E',
              color: '#FFFFFF',
              minWidth: 120,
              '&:hover': {
                backgroundColor: '#3D2D2D',
              },
            }}
          >
            Subscribe
          </Button>
        </Box>

        {error && (
          <Typography variant="caption" sx={{ color: 'error.main', mt: 1, px: 2 }}>
            {error}
          </Typography>
        )}

        {submitted && (
          <Typography variant="caption" sx={{ color: 'success.main', mt: 1, px: 2, fontWeight: 600 }}>
            Thank you for subscribing!
          </Typography>
        )}
      </Box>
    </Box>
  );
});

