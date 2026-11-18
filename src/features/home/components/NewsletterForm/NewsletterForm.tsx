'use client';

import * as React from 'react';
import { Box, Typography, TextField, Button } from '@mui/material';
import { siteConfig } from '@/config/site';
import { NewsletterFormProps } from './NewsletterForm.types';
import { useNewsletterForm } from './useNewsletterForm';
import {
  containerStyles,
  textBlockStyles,
  titleStyles,
  formContainerStyles,
  inputRowStyles,
  inputFieldSx,
  subscribeButtonStyles,
} from './NewsletterForm.styles';

export const NewsletterForm = React.memo(function NewsletterForm(_props: NewsletterFormProps) {
  const {
    email,
    submitted,
    error,
    handleEmailChange,
    handleSubmit,
  } = useNewsletterForm();

  return (
    <Box sx={containerStyles}>
      <Box sx={textBlockStyles}>
        <Typography variant="h3" sx={titleStyles}>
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
        sx={formContainerStyles}
      >
        <Box sx={inputRowStyles}>
          <TextField
            placeholder="Your email address"
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            size="small"
            fullWidth
            sx={inputFieldSx}
          />

          <Button
            type="submit"
            variant="contained"
            color="secondary"
            sx={subscribeButtonStyles}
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

