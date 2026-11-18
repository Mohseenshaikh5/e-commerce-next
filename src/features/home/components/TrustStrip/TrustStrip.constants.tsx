import * as React from 'react';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { TrustItem } from './TrustStrip.types';

export const TRUST_ITEMS: TrustItem[] = [
  {
    title: 'Free shipping',
    subtitle: 'On eligible orders',
    icon: <LocalShippingOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: 'Authentic products',
    subtitle: 'Sourced from brands',
    icon: <ShieldOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: 'Easy returns',
    subtitle: 'Simple return requests',
    icon: <AutorenewOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: 'Secure payments',
    subtitle: 'UPI, cards, COD',
    icon: <LockOutlinedIcon sx={{ fontSize: 24 }} />,
  },
];

