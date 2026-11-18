'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  Divider,
  Avatar,
} from '@mui/material';
import Link from 'next/link';
import { ProfileSectionProps } from './ProfileSection.types';
import {
  profileCardSx,
  userRowSx,
  avatarSx,
  userNameSx,
  dividerSx,
  detailsListSx,
  fieldLabelSx,
  fieldValueSx,
  buttonGroupSx,
  ordersButtonSx,
  toggleAdminButtonSx,
} from './ProfileSection.styles';

export const ProfileSection = React.memo(function ProfileSection({
  user,
  isAdmin,
  onToggleAdminRole,
  sx,
}: ProfileSectionProps) {
  return (
    <Card sx={[profileCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={userRowSx}>
        <Avatar sx={avatarSx}>
          {user?.name?.[0] || 'A'}
        </Avatar>
        <Box>
          <Typography variant="h6" sx={userNameSx}>
            {user?.name || 'Aisha Kapoor'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {user?.email || 'aisha.kapoor@example.com'}
          </Typography>
        </Box>
      </Box>

      <Divider sx={dividerSx} />

      <Box sx={detailsListSx}>
        <Box>
          <Typography variant="caption" sx={fieldLabelSx}>
            PHONE NUMBER
          </Typography>
          <Typography variant="body2" sx={fieldValueSx}>
            {user?.phone || '+91 98765 43210'}
          </Typography>
        </Box>

        <Box>
          <Typography variant="caption" sx={fieldLabelSx}>
            ACCOUNT ROLE
          </Typography>
          <Typography
            variant="body2"
            sx={{ ...fieldValueSx, textTransform: 'capitalize' }}
          >
            {user?.role || 'Customer'}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ my: 2.5 }} />

      <Box sx={buttonGroupSx}>
        <Button
          component={Link}
          href="/account/orders"
          variant="outlined"
          color="secondary"
          size="small"
          sx={ordersButtonSx}
        >
          View orders
        </Button>

        <Button
          onClick={onToggleAdminRole}
          variant="text"
          size="small"
          sx={toggleAdminButtonSx}
        >
          Toggle Admin Role ({isAdmin ? 'Admin' : 'Customer'})
        </Button>
      </Box>
    </Card>
  );
});

