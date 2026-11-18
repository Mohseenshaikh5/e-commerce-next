'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControlLabel,
  Checkbox,
  Card,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { AddressFormProps } from './AddressForm.types';
import { indianStates } from './AddressForm.constants';
import {
  stepCardSx,
  stepHeaderSx,
  stepNumberSx,
  stepTitleSx,
  inputFieldSx,
  selectFieldSx,
} from './AddressForm.styles';

export const AddressForm = React.memo(function AddressForm({
  control,
  errors,
}: AddressFormProps) {
  return (
    <Card sx={stepCardSx}>
      <Box sx={stepHeaderSx}>
        <Box sx={stepNumberSx}>3</Box>
        <Typography variant="h5" sx={stepTitleSx}>
          Delivery address
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        {/* Full Name */}
        <Grid item xs={12} sm={6}>
          <Controller
            name="shippingAddress.fullName"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  Full name
                </Typography>
                <TextField
                  {...field}
                  placeholder="Name as on the parcel"
                  fullWidth
                  error={!!errors.shippingAddress?.fullName}
                  helperText={errors.shippingAddress?.fullName?.message}
                  sx={inputFieldSx}
                />
              </Box>
            )}
          />
        </Grid>

        {/* Pincode */}
        <Grid item xs={12} sm={6}>
          <Controller
            name="shippingAddress.pincode"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  Pincode
                </Typography>
                <TextField
                  {...field}
                  placeholder="6-digit pincode"
                  type="text"
                  fullWidth
                  error={!!errors.shippingAddress?.pincode}
                  helperText={errors.shippingAddress?.pincode?.message}
                  onChange={(e) =>
                    field.onChange(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  sx={inputFieldSx}
                />
              </Box>
            )}
          />
        </Grid>

        {/* Address Line 1 */}
        <Grid item xs={12}>
          <Controller
            name="shippingAddress.addressLine1"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  Address line 1
                </Typography>
                <TextField
                  {...field}
                  placeholder="House no., building, street"
                  fullWidth
                  error={!!errors.shippingAddress?.addressLine1}
                  helperText={errors.shippingAddress?.addressLine1?.message}
                  sx={inputFieldSx}
                />
              </Box>
            )}
          />
        </Grid>

        {/* Address Line 2 */}
        <Grid item xs={12}>
          <Controller
            name="shippingAddress.addressLine2"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  Address line 2 (optional)
                </Typography>
                <TextField
                  {...field}
                  placeholder="Area, landmark"
                  fullWidth
                  sx={inputFieldSx}
                />
              </Box>
            )}
          />
        </Grid>

        {/* City */}
        <Grid item xs={12} sm={6}>
          <Controller
            name="shippingAddress.city"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  City
                </Typography>
                <TextField
                  {...field}
                  placeholder="City"
                  fullWidth
                  error={!!errors.shippingAddress?.city}
                  helperText={errors.shippingAddress?.city?.message}
                  sx={inputFieldSx}
                />
              </Box>
            )}
          />
        </Grid>

        {/* State */}
        <Grid item xs={12} sm={6}>
          <Controller
            name="shippingAddress.state"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  State
                </Typography>
                <FormControl
                  fullWidth
                  size="small"
                  error={!!errors.shippingAddress?.state}
                >
                  <Select
                    {...field}
                    displayEmpty
                    sx={selectFieldSx}
                  >
                    <MenuItem value="" disabled>
                      Select state
                    </MenuItem>
                    {indianStates.map((st) => (
                      <MenuItem key={st} value={st}>
                        {st}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
            )}
          />
        </Grid>

        {/* Save Address */}
        <Grid item xs={12}>
          <Controller
            name="shippingAddress.saveAddress"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={
                  <Checkbox checked={field.value} onChange={field.onChange} />
                }
                label={
                  <Typography
                    variant="body2"
                    sx={{ color: 'text.secondary', fontSize: '0.875rem' }}
                  >
                    Save this address for next time
                  </Typography>
                }
              />
            )}
          />
        </Grid>
      </Grid>
    </Card>
  );
});

