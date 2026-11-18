'use client';

import * as React from 'react';
import { Box, Typography, Grid } from '@mui/material';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ProfileSection } from '../ProfileSection';
import { AddressBook } from '../AddressBook';
import { AccountViewProps } from './AccountView.types';
import { useAccount } from '../../hooks/useAccount';
import {
  headerBoxSx,
  titleSx,
  descriptionSx,
} from './AccountView.styles';

export const AccountView = React.memo(function AccountView({
  sx,
}: AccountViewProps) {
  const { user, isAdmin, defaultAddress, toggleAdminRole } = useAccount();

  return (
    <PageContainer sx={sx}>
      <Breadcrumbs items={[{ label: 'My Account' }]} />

      <Box sx={headerBoxSx}>
        <Typography variant="h3" component="h1" sx={titleSx}>
          My Account
        </Typography>
        <Typography variant="body1" sx={descriptionSx}>
          Manage your personal details, delivery addresses, and orders.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <ProfileSection
            user={user}
            isAdmin={isAdmin}
            onToggleAdminRole={toggleAdminRole}
          />
        </Grid>

        <Grid item xs={12} md={6}>
          <AddressBook address={defaultAddress} />
        </Grid>
      </Grid>
    </PageContainer>
  );
});

