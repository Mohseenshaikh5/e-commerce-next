'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  CircularProgress,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import { isValidPincode, getEstimatedDeliveryDate } from '@/lib/utils';
import { siteConfig } from '@/config/site';

export const PincodeChecker = React.memo(function PincodeChecker() {
  const [pincode, setPincode] = React.useState('');
  const [status, setStatus] = React.useState<{
    checked: boolean;
    valid?: boolean;
    deliveryDateStr?: string;
    isCodAvailable?: boolean;
  }>({ checked: false });
  const [loading, setLoading] = React.useState(false);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincode.trim()) return;

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const valid = isValidPincode(pincode);
      if (valid) {
        const est = getEstimatedDeliveryDate(pincode);
        setStatus({
          checked: true,
          valid: true,
          deliveryDateStr: est.deliveryDateStr,
          isCodAvailable: est.isCodAvailable,
        });
      } else {
        setStatus({
          checked: true,
          valid: false,
        });
      }
    }, 400);
  };

  return (
    <Box sx={{ my: 3.5, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
      <Typography variant="body2" sx={{ fontWeight: 600, mb: 1.5 }}>
        Check delivery
      </Typography>

      <Box
        component="form"
        onSubmit={handleCheck}
        sx={{
          display: 'flex',
          gap: 1.5,
          maxWidth: 420,
          mb: 1.5,
        }}
      >
        <TextField
          placeholder="Enter pincode"
          value={pincode}
          onChange={(e) => {
            setPincode(e.target.value.replace(/\D/g, '').slice(0, 6));
            if (status.checked) setStatus({ checked: false });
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
          variant="outlined"
          color="secondary"
          disabled={loading || pincode.length < 6}
          sx={{
            borderRadius: '999px',
            minWidth: 90,
            px: 3,
          }}
        >
          {loading ? <CircularProgress size={20} /> : 'Check'}
        </Button>
      </Box>

      {/* Result feedback */}
      {status.checked && status.valid && (
        <Box
          sx={{
            p: 1.75,
            borderRadius: 3,
            backgroundColor: 'rgba(76, 102, 87, 0.08)',
            border: '1px solid rgba(76, 102, 87, 0.2)',
            mb: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <CheckCircleOutlineIcon sx={{ color: 'success.main', fontSize: 18 }} />
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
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

      {/* Trust bullet points from MVP */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
          <LocalShippingOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
            Free shipping on eligible orders
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
          <AutorenewOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
            Easy returns on unopened products (within {siteConfig.commerce.returnsAcceptedDays} days)
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.secondary' }}>
          <ShieldOutlinedIcon sx={{ fontSize: 18, color: 'primary.main' }} />
          <Typography variant="body2" sx={{ fontSize: '0.875rem' }}>
            100% authentic product sourced directly from brand
          </Typography>
        </Box>
      </Box>
    </Box>
  );
});
