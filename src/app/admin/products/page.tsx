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
  Button,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Link from 'next/link';
import Image from 'next/image';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { formatPrice } from '@/lib/format';
import { ProductIllustration } from '@/components/common/ProductIllustration';

export default function AdminProductsPage() {
  const { data } = useGetProductsQuery();
  const products = data?.items || [];

  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
        }}
      >
        <Box>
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
            Products Catalogue
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Manage inventory items, pricing, shade swatches, and active badges.
          </Typography>
        </Box>

        <Button
          component={Link}
          href="/admin/products/new"
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={{ borderRadius: '999px', px: 3, fontWeight: 600 }}
        >
          Add product
        </Button>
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
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>PRODUCT</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CATEGORY</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>PRICE</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>STOCK</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>BADGE</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  ACTION
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id} hover sx={{ '& td': { borderColor: 'divider' } }}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2,
                          backgroundColor: p.tintBg || '#F3E1DC',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          position: 'relative',
                          overflow: 'hidden',
                          p: 0.5,
                        }}
                      >
                        {p.image ? (
                          <Box sx={{ position: 'relative', width: '85%', height: '85%' }}>
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="44px"
                              style={{ objectFit: 'contain' }}
                            />
                          </Box>
                        ) : (
                          <ProductIllustration type={p.illustrationType} size={30} />
                        )}
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {p.name}
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {p.subtitle}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>{formatPrice(p.price)}</TableCell>
                  <TableCell>
                    <Chip
                      label={`${p.stockCount} units`}
                      size="small"
                      sx={{
                        backgroundColor: p.stockCount <= 5 ? '#FBEBC8' : '#E0ECE3',
                        color: p.stockCount <= 5 ? '#8A5A00' : '#4C6657',
                        fontWeight: 600,
                      }}
                    />
                  </TableCell>
                  <TableCell>
                    {p.badge && (
                      <Chip
                        label={p.badge}
                        size="small"
                        sx={{ backgroundColor: '#F3E1DC', color: '#2A1E1E', fontWeight: 600 }}
                      />
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      component={Link}
                      href={`/product/${p.slug}`}
                      target="_blank"
                      size="small"
                      sx={{
                        p: 0,
                        minHeight: 'auto',
                        textDecoration: 'underline',
                        color: 'primary.main',
                      }}
                    >
                      View Live
                    </Button>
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

