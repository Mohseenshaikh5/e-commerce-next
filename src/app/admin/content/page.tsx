'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
  TextField,
  Button,
} from '@mui/material';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export default function AdminContentPage() {
  const dispatch = useAppDispatch();
  const [announcement, setAnnouncement] = React.useState(
    `Free shipping above ₹${siteConfig.commerce.freeShippingThreshold} · Cash on delivery available · Easy returns`
  );
  const [heroHeading, setHeroHeading] = React.useState('Skin that glows.\nColour that stays.');
  const [welcomeDiscount, setWelcomeDiscount] = React.useState(
    siteConfig.welcomeOffer.discountPercent.toString()
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(
      showNotification({
        message: 'Store banners and promotional copy updated successfully!',
        severity: 'success',
      })
    );
  };

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: '2rem',
            fontWeight: 500,
            mb: 0.5,
          }}
        >
          Banners & Store Content
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Customize homepage announcement bars, hero headlines, and seasonal promotions.
        </Typography>
      </Box>

      <Card
        sx={{
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          p: 4,
          backgroundColor: '#FFFFFF',
        }}
      >
        <Box component="form" onSubmit={handleSave}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Top Announcement Bar Text
              </Typography>
              <TextField
                value={announcement}
                onChange={(e) => setAnnouncement(e.target.value)}
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Hero Main Headline
              </Typography>
              <TextField
                value={heroHeading}
                onChange={(e) => setHeroHeading(e.target.value)}
                multiline
                rows={2}
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Welcome Offer Discount (%)
              </Typography>
              <TextField
                value={welcomeDiscount}
                onChange={(e) => setWelcomeDiscount(e.target.value)}
                type="number"
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={{ borderRadius: '999px', px: 4, py: 1 }}
            >
              Save Changes
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
}

