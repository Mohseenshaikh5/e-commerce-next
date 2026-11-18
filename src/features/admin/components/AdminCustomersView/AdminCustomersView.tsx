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
import { AdminCustomersViewProps } from './AdminCustomersView.types';
import { adminCustomersViewStyles as styles } from './AdminCustomersView.styles';
import { MOCK_CUSTOMERS } from './AdminCustomersView.constants';

export const AdminCustomersView: React.FC<AdminCustomersViewProps> = () => {
  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Customer Directory
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Registered clients, lifetime order frequency, and purchase totals.
        </Typography>
      </Box>

      <Card sx={styles.card}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={styles.tableHeaderRow}>
                <TableCell sx={styles.tableHeaderCell}>CUSTOMER</TableCell>
                <TableCell sx={styles.tableHeaderCell}>CONTACT</TableCell>
                <TableCell sx={styles.tableHeaderCell}>LOCATION</TableCell>
                <TableCell sx={styles.tableHeaderCell}>ORDERS</TableCell>
                <TableCell align="right" sx={styles.tableHeaderCell}>
                  TOTAL SPENT
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {MOCK_CUSTOMERS.map((c) => (
                <TableRow key={c.id} hover sx={styles.tableBodyRow}>
                  <TableCell sx={styles.customerName}>{c.name}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{c.email}</Typography>
                    <Typography variant="caption" sx={styles.contactPhone}>
                      {c.phone}
                    </Typography>
                  </TableCell>
                  <TableCell>{c.location}</TableCell>
                  <TableCell>{c.orders}</TableCell>
                  <TableCell align="right" sx={styles.totalSpent}>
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
};
