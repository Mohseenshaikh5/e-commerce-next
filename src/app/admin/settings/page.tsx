'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
  TextField,
  Button,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export default function AdminSettingsPage() {
  const dispatch = useAppDispatch();
  const [storeName, setStoreName] = React.useState<string>(siteConfig.name);
  const [shippingThreshold, setShippingThreshold] = React.useState(
    siteConfig.commerce.freeShippingThreshold.toString()
  );
  const [standardShipping, setStandardShipping] = React.useState(
    siteConfig.commerce.standardShippingFee.toString()
  );
  const [codAvailable, setCodAvailable] = React.useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(
      showNotification({
        message: 'Store configuration saved!',
        severity: 'success',
      })
    );
  };

  return (
    <Box sx={{ maxWidth: 880, mx: 'auto' }}>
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
          Store Settings
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Configure currency rules, free shipping thresholds, and payment integrations.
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
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Store Brand Name
              </Typography>
              <TextField
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Store Currency
              </Typography>
              <TextField
                value="INR (₹)"
                disabled
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Free Shipping Threshold (₹)
              </Typography>
              <TextField
                value={shippingThreshold}
                onChange={(e) => setShippingThreshold(e.target.value)}
                type="number"
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Standard Shipping Fee (₹)
              </Typography>
              <TextField
                value={standardShipping}
                onChange={(e) => setStandardShipping(e.target.value)}
                type="number"
                fullWidth
                size="small"
              />
            </Grid>

            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={codAvailable}
                    onChange={(e) => setCodAvailable(e.target.checked)}
                    color="primary"
                  />
                }
                label="Enable Cash on Delivery (COD)"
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
              Save Configuration
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
}
