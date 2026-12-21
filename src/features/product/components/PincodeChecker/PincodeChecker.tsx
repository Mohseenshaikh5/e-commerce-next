'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  TextField,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { ActionButton } from '@/components/common';
import { siteConfig } from '@/config/site';
import { PincodeCheckerProps } from './PincodeChecker.types';
import { usePincodeChecker } from './usePincodeChecker';
import {
  containerStyles,
  titleStyles,
  formRowStyles,
  inputFieldSx,
  checkButtonSx,
  successBoxStyles,
  successHeaderRowStyles,
  successTextStyles,
  trustListStyles,
  trustItemStyles,
  trustIconStyles,
} from './PincodeChecker.styles';

export const PincodeChecker = React.memo(function PincodeChecker(_props: PincodeCheckerProps) {
  const {
    pincode,
    status,
    loading,
    handlePincodeChange,
    handleCheck,
  } = usePincodeChecker();

  return (
    <Box sx={containerStyles}>
      <Typography variant="body2" sx={titleStyles}>
        Check delivery
      </Typography>

      <Box
        component="form"
        onSubmit={handleCheck}
        sx={formRowStyles}
      >
        <TextField
          placeholder="Enter pincode"
          value={pincode}
          onChange={(e) => handlePincodeChange(e.target.value)}
          size="small"
          fullWidth
          sx={inputFieldSx}
        />
        <ActionButton
          type="submit"
          variant="outlined"
          color="secondary"
          loading={loading}
          disabled={pincode.length < 6}
          spinnerSize={18}
          sx={checkButtonSx}
        >
          Check
        </ActionButton>
      </Box>

      {/* Result feedback */}
      {status.checked && status.valid && (
        <Box sx={successBoxStyles}>
          <Box sx={successHeaderRowStyles}>
            <CheckCircleOutlineIcon sx={{ color: 'success.main', fontSize: 18 }} />
            <Typography variant="body2" sx={successTextStyles}>
              Delivery by {status.deliveryDateStr}
            </Typography>
          </Box>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
            {status.isCodAvailable
              ? 'Cash on delivery is available for this pincode.'
              : 'Prepaid orders only for this pincode.'}
          </Typography>
        </Box>
      )}

      {status.checked && !status.valid && (
        <Typography variant="caption" sx={{ color: 'error.main', display: 'block', mb: 2 }}>
          Please enter a valid 6-digit Indian PIN code.
        </Typography>
      )}

      {!status.checked && (
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 2.5 }}>
          See the delivery date and whether cash on delivery is available.
        </Typography>
      )}

      {/* Trust bullet points */}
      <Box sx={trustListStyles}>
        <Box sx={trustItemStyles}>
          <LocalShippingOutlinedIcon sx={trustIconStyles} />
          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
            Free shipping on eligible orders
          </Typography>
        </Box>

        <Box sx={trustItemStyles}>
          <AutorenewOutlinedIcon sx={trustIconStyles} />
          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
            Easy returns on unopened products (within {siteConfig.commerce.returnsAcceptedDays} days)
          </Typography>
        </Box>

        <Box sx={trustItemStyles}>
          <ShieldOutlinedIcon sx={trustIconStyles} />
          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
            100% authentic product sourced directly from brand
          </Typography>
        </Box>
      </Box>
    </Box>
  );
});

