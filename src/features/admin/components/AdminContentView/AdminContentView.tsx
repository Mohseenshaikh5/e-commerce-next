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
import { AdminContentViewProps } from './AdminContentView.types';
import { adminContentViewStyles as styles } from './AdminContentView.styles';
import { useAdminContent } from './useAdminContent';

export const AdminContentView: React.FC<AdminContentViewProps> = () => {
  const {
    announcement,
    setAnnouncement,
    heroHeading,
    setHeroHeading,
    welcomeDiscount,
    setWelcomeDiscount,
    handleSave,
  } = useAdminContent();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Banners & Store Content
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Customize homepage announcement bars, hero headlines, and seasonal promotions.
        </Typography>
      </Box>

      <Card sx={styles.card}>
        <Box component="form" onSubmit={handleSave}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={styles.fieldTitle}>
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
              <Typography variant="subtitle2" sx={styles.fieldTitle}>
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
              <Typography variant="subtitle2" sx={styles.fieldTitle}>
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

          <Box sx={styles.actions}>
            <Button
              type="submit"
              variant="contained"
              color="primary"
              sx={styles.submitBtn}
            >
              Save Changes
            </Button>
          </Box>
        </Box>
      </Card>
    </Box>
  );
};
