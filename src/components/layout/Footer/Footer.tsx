'use client';

import * as React from 'react';
import { Box, Container, Grid, Typography, Divider } from '@mui/material';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { FooterProps } from './Footer.types';
import {
  footerRootStyles,
  containerStyles,
  brandTitleStyles,
  brandTaglineStyles,
  columnHeadingStyles,
  linkListStyles,
  linkItemStyles,
  linkTextStyles,
  dividerStyles,
  bottomRowStyles,
  copyrightStyles,
  paymentMethodsStyles,
} from './Footer.styles';

export const Footer = React.memo(function Footer(_props: FooterProps) {
  return (
    <Box component="footer" sx={footerRootStyles}>
      <Container maxWidth="lg" sx={containerStyles}>
        <Grid container spacing={{ xs: 4, md: 6 }}>
          {/* Brand Info */}
          <Grid item xs={12} md={4}>
            <Link href="/" prefetch={true} style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography variant="h4" sx={brandTitleStyles}>
                {siteConfig.name}
              </Typography>
            </Link>
            <Typography variant="body2" sx={brandTaglineStyles}>
              {siteConfig.tagline}
            </Typography>
          </Grid>

          {/* SHOP Column */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography variant="caption" sx={columnHeadingStyles}>
              SHOP
            </Typography>
            <Box component="ul" sx={linkListStyles}>
              {siteConfig.footerLinks.shop.map((link) => (
                <Box component="li" key={link.label} sx={linkItemStyles}>
                  <Link
                    href={link.href}
                    prefetch={true}
                    style={{ textDecoration: 'none' }}
                  >
                    <Typography variant="body2" sx={linkTextStyles}>
                      {link.label}
                    </Typography>
                  </Link>
                </Box>
              ))}
            </Box>
          </Grid>

          {/* HELP Column */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography variant="caption" sx={columnHeadingStyles}>
              HELP
            </Typography>
            <Box component="ul" sx={linkListStyles}>
              {siteConfig.footerLinks.help.map((link) => (
                <Box component="li" key={link.label} sx={linkItemStyles}>
                  <Link href={link.href} style={{ textDecoration: 'none' }}>
                    <Typography variant="body2" sx={linkTextStyles}>
                      {link.label}
                    </Typography>
                  </Link>
                </Box>
              ))}
            </Box>
          </Grid>

          {/* COMPANY Column */}
          <Grid item xs={6} sm={4} md={3}>
            <Typography variant="caption" sx={columnHeadingStyles}>
              COMPANY
            </Typography>
            <Box component="ul" sx={linkListStyles}>
              {siteConfig.footerLinks.company.map((link) => (
                <Box component="li" key={link.label} sx={linkItemStyles}>
                  <Link href={link.href} style={{ textDecoration: 'none' }}>
                    <Typography variant="body2" sx={linkTextStyles}>
                      {link.label}
                    </Typography>
                  </Link>
                </Box>
              ))}
            </Box>
          </Grid>
        </Grid>

        <Divider sx={dividerStyles} />

        {/* Bottom copyright line */}
        <Box sx={bottomRowStyles}>
          <Typography variant="caption" sx={copyrightStyles}>
            © 2026 {siteConfig.name}. All rights reserved.
          </Typography>

          <Typography variant="caption" sx={paymentMethodsStyles}>
            We accept UPI · Cards · Net banking · Cash on delivery
          </Typography>
        </Box>
      </Container>
    </Box>
  );
});

