'use client';

import * as React from 'react';
import { Box, Container, Grid, Typography, Divider } from '@mui/material';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

export const Footer = React.memo(function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        backgroundColor: 'secondary.main', // #2A1E1E
        color: '#FFFFFF',
        pt: { xs: 6, md: 8 },
        pb: 4,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg" sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {/* Brand Info */}
          <Grid item xs={12} md={4}>
            <Link href="/" prefetch={true} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography
                variant="h4"
                sx={{
                  fontFamily: 'var(--font-fraunces), serif',
                  fontWeight: 600,
                  fontSize: '2rem',
                  color: '#FFFFFF',
                  mb: 1.5,
                  letterSpacing: '-0.02em',
                }}
              >
                {siteConfig.name}
              </Typography>
            </Link>
            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255, 255, 255, 0.7)',
                maxWidth: 280,
                lineHeight: 1.6,
              }}
            >
              {siteConfig.tagline}
            </Typography>
          </Grid>

          {/* SHOP Column */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: 'rgba(255, 255, 255, 0.5)',
                display: 'block',
                mb: 2,
              }}
            >
              SHOP
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {siteConfig.footerLinks.shop.map((link) => (
                <Box component="li" key={link.label} sx={{ mb: 1.25 }}>
                  <Link
                    href={link.href}
                    prefetch={true}
                    style={{ textDecoration: 'none' }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.85)',
                        '&:hover': {
                          color: '#FFFFFF',
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      {link.label}
                    </Typography>
                  </Link>
                </Box>
              ))}
            </Box>
          </Grid>

          {/* HELP Column */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: 'rgba(255, 255, 255, 0.5)',
                display: 'block',
                mb: 2,
              }}
            >
              HELP
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {siteConfig.footerLinks.help.map((link) => (
                <Box component="li" key={link.label} sx={{ mb: 1.25 }}>
                  <Link
                    href={link.href}
                    style={{ textDecoration: 'none' }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.85)',
                        '&:hover': {
                          color: '#FFFFFF',
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      {link.label}
                    </Typography>
                  </Link>
                </Box>
              ))}
            </Box>
          </Grid>

          {/* COMPANY Column */}
          <Grid item xs={6} sm={4} md={3}>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                letterSpacing: '0.08em',
                color: 'rgba(255, 255, 255, 0.5)',
                display: 'block',
                mb: 2,
              }}
            >
              COMPANY
            </Typography>
            <Box component="ul" sx={{ listStyle: 'none', p: 0, m: 0 }}>
              {siteConfig.footerLinks.company.map((link) => (
                <Box component="li" key={link.label} sx={{ mb: 1.25 }}>
                  <Link
                    href={link.href}
                    style={{ textDecoration: 'none' }}
                  >
                    <Typography
                      variant="body2"
                      sx={{
                        color: 'rgba(255, 255, 255, 0.85)',
                        '&:hover': {
                          color: '#FFFFFF',
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      {link.label}
                    </Typography>
                  </Link>
                </Box>
              ))}
            </Box>
          </Grid>
        </Grid>

        <Divider
          sx={{
            my: 4,
            borderColor: 'rgba(255, 255, 255, 0.12)',
          }}
        />

        {/* Bottom copyright line */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            textAlign: { xs: 'center', sm: 'left' },
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: 'rgba(255, 255, 255, 0.5)', fontSize: '0.8125rem' }}
          >
            © 2026 {siteConfig.name}. All rights reserved.
          </Typography>

          <Typography
            variant="caption"
            sx={{ color: 'rgba(255, 255, 255, 0.65)', fontSize: '0.8125rem' }}
          >
            We accept UPI · Cards · Net banking · Cash on delivery
          </Typography>
        </Box>
      </Container>
    </Box>
  );
});

