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
import { formatPrice } from '@/lib/format';
import { ProductIllustration } from '@/components/common/ProductIllustration';
import { AdminProductsViewProps } from './AdminProductsView.types';
import { useAdminProducts } from './useAdminProducts';
import {
  productsWrapperSx,
  headerFlexSx,
  titleSx,
  addBtnSx,
  tableCardSx,
  getThumbnailSx,
} from './AdminProductsView.styles';

export const AdminProductsView = React.memo(function AdminProductsView({
  sx,
}: AdminProductsViewProps) {
  const { products } = useAdminProducts();

  return (
    <Box sx={[productsWrapperSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={headerFlexSx}>
        <Box>
          <Typography variant="h3" component="h1" sx={titleSx}>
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
          sx={addBtnSx}
        >
          Add product
        </Button>
      </Box>

      <Card sx={tableCardSx}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow
                sx={{
                  '& th': { borderBottom: '1px solid', borderColor: 'divider' },
                }}
              >
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  PRODUCT
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  CATEGORY
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  PRICE
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  STOCK
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  BADGE
                </TableCell>
                <TableCell
                  align="right"
                  sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                >
                  ACTION
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => (
                <TableRow
                  key={p.id}
                  hover
                  sx={{ '& td': { borderColor: 'divider' } }}
                >
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={getThumbnailSx(p.tintBg)}>
                        {p.image ? (
                          <Box
                            sx={{
                              position: 'relative',
                              width: '85%',
                              height: '85%',
                            }}
                          >
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="44px"
                              style={{ objectFit: 'contain' }}
                            />
                          </Box>
                        ) : (
                          <ProductIllustration
                            type={p.illustrationType}
                            size={30}
                          />
                        )}
                      </Box>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {p.name}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary' }}
                        >
                          {p.subtitle}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{p.category}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    {formatPrice(p.price)}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={`${p.stockCount} units`}
                      size="small"
                      sx={{
                        backgroundColor:
                          p.stockCount <= 5 ? '#FBEBC8' : '#E0ECE3',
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
                        sx={{
                          backgroundColor: '#F3E1DC',
                          color: '#2A1E1E',
                          fontWeight: 600,
                        }}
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
});
