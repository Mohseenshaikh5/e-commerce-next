'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { formatPrice } from '@/lib/format';

const mockCustomers = [
  { id: 'c-1', name: 'Aisha Kapoor', email: 'aisha.kapoor@example.com', phone: '+91 98765 43210', orders: 4, totalSpent: 4240, location: 'New Delhi' },
  { id: 'c-2', name: 'Rohan Mehra', email: 'rohan.m@example.com', phone: '+91 98234 56789', orders: 2, totalSpent: 1848, location: 'Mumbai' },
  { id: 'c-3', name: 'Priya Sharma', email: 'priya.s@example.com', phone: '+91 97123 45678', orders: 3, totalSpent: 3690, location: 'Bengaluru' },
  { id: 'c-4', name: 'Neha Patel', email: 'neha.p@example.com', phone: '+91 96123 45678', orders: 1, totalSpent: 399, location: 'Chennai' },
  { id: 'c-5', name: 'Imran Sheikh', email: 'imran.s@example.com', phone: '+91 95123 45678', orders: 2, totalSpent: 1796, location: 'Hyderabad' },
];

export default function AdminCustomersPage() {
  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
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
          Customer Directory
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Registered clients, lifetime order frequency, and purchase totals.
        </Typography>
      </Box>

      <Card
        sx={{
          borderRadius: 1,
          border: '1px solid',
          borderColor: 'divider',
          p: 3,
          backgroundColor: '#FFFFFF',
        }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { borderBottom: '1px solid', borderColor: 'divider' } }}>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CUSTOMER</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CONTACT</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>LOCATION</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>ORDERS</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  TOTAL SPENT
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockCustomers.map((c) => (
                <TableRow key={c.id} hover sx={{ '& td': { borderColor: 'divider' } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{c.name}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{c.email}</Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      {c.phone}
                    </Typography>
                  </TableCell>
                  <TableCell>{c.location}</TableCell>
                  <TableCell>{c.orders}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {formatPrice(c.totalSpent)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </Box>
  );
}

