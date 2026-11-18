'use client';

import * as React from 'react';
import { Box, Typography, Card, Button, Divider } from '@mui/material';
import Link from 'next/link';
import { AddressBookProps } from './AddressBook.types';
import {
  addressCardSx,
  cardTitleSx,
  addressDetailsSx,
  dividerSx,
  manageButtonSx,
} from './AddressBook.styles';

export const AddressBook = React.memo(function AddressBook({
  address,
  sx,
}: AddressBookProps) {
  return (
    <Card sx={[addressCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="h6" sx={cardTitleSx}>
        Default Delivery Address
      </Typography>

      {address ? (
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
            {address.fullName}
          </Typography>
          <Typography variant="body2" sx={addressDetailsSx}>
            {address.addressLine1}
            <br />
            {address.city}, {address.state} – {address.pincode}
          </Typography>
        </Box>
      ) : (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          No addresses saved yet.
        </Typography>
      )}

      <Divider sx={dividerSx} />

      <Button
        component={Link}
        href="/checkout"
        variant="outlined"
        color="secondary"
        size="small"
        sx={manageButtonSx}
      >
        Manage in checkout
      </Button>
    </Card>
  );
});

