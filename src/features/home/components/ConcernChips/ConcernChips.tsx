'use client';

import * as React from 'react';
import { Box, Typography, Chip, Grid, Card, Button } from '@mui/material';
import { siteConfig } from '@/config/site';
import { ConcernChipsProps } from './ConcernChips.types';
import { useConcernChips } from './useConcernChips';
import {
  containerStyles,
  leftColumnContentStyles,
  titleStyles,
  descriptionStyles,
  chipsWrapStyles,
  concernChipStyles,
  quizCardStyles,
  quizCaptionStyles,
  quizTitleStyles,
  quizDescriptionStyles,
  quizButtonStyles,
} from './ConcernChips.styles';

export const ConcernChips = React.memo(function ConcernChips(_props: ConcernChipsProps) {
  const { handleConcernClick, handleOpenSkinQuiz } = useConcernChips();

  return (
    <Box sx={containerStyles}>
      <Grid container spacing={{ xs: 4, md: 5 }} alignItems="stretch">
        {/* Left: Shop by concern chips */}
        <Grid item xs={12} md={7}>
          <Box sx={leftColumnContentStyles}>
            <Typography variant="h3" sx={titleStyles}>
              Shop by concern
            </Typography>

            <Typography variant="body1" sx={descriptionStyles}>
              Tell us what your skin needs and we will show products that help.
            </Typography>

            <Box sx={chipsWrapStyles}>
              {siteConfig.concerns.map((concern) => (
                <Chip
                  key={concern}
                  label={concern}
                  onClick={() => handleConcernClick(concern)}
                  sx={concernChipStyles}
                />
              ))}
            </Box>
          </Box>
        </Grid>

        {/* Right: Skin Quiz Box */}
        <Grid item xs={12} md={5}>
          <Card sx={quizCardStyles}>
            <Box>
              <Typography variant="caption" sx={quizCaptionStyles}>
                SKIN QUIZ
              </Typography>

              <Typography variant="h4" sx={quizTitleStyles}>
                Not sure where to start?
              </Typography>

              <Typography variant="body2" sx={quizDescriptionStyles}>
                Answer a few quick questions and get a routine matched to your skin
                type, concerns and budget.
              </Typography>
            </Box>

            <Button
              onClick={handleOpenSkinQuiz}
              variant="contained"
              sx={quizButtonStyles}
            >
              Take the skin quiz
            </Button>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
});

