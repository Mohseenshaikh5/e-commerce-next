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
import { AdminSettingsViewProps } from './AdminSettingsView.types';
import { adminSettingsViewStyles as styles } from './AdminSettingsView.styles';
import { useAdminSettings } from './useAdminSettings';

export const AdminSettingsView: React.FC<AdminSettingsViewProps> = () => {
  const {
    storeName,
    setStoreName,
    shippingThreshold,
    setShippingThreshold,
    standardShipping,
    setStandardShipping,
    codAvailable,
    setCodAvailable,
    handleSave,
  } = useAdminSettings();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Store Settings
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Configure currency rules, free shipping thresholds, and payment integrations.
        </Typography>
      </Box>

      <Card sx={styles.card}>
        <Box component="form" onSubmit={handleSave}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={styles.fieldTitle}>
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
              <Typography variant="subtitle2" sx={styles.fieldTitle}>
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
              <Typography variant="subtitle2" sx={styles.fieldTitle}>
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
              <Typography variant="subtitle2" sx={styles.fieldTitle}>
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

          <Box sx={styles.actions}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={styles.submitBtn}
            >
              Save Configuration
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
};
