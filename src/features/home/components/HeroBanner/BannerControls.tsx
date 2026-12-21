'use client';

import * as React from 'react';
import { Box, IconButton } from '@mui/material';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import type { BannerControlsProps } from './HeroBanner.types';
import {
  arrowBtnStyles,
  controlsRowStyles,
  dotsRowStyles,
  getDotStyles,
} from './HeroBanner.styles';

export const BannerControls = React.memo(function BannerControls({
  total,
  activeIndex,
  isPaused,
  onPrev,
  onNext,
  onSelect,
  onTogglePause,
}: BannerControlsProps) {
  if (total <= 1) return null;

  return (
    <Box sx={controlsRowStyles} aria-label="Hero banner controls">
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <IconButton
          aria-label="Previous banner"
          onClick={onPrev}
          sx={arrowBtnStyles}
        >
          <ChevronLeftIcon />
        </IconButton>

        <IconButton
          aria-label="Next banner"
          onClick={onNext}
          sx={arrowBtnStyles}
        >
          <ChevronRightIcon />
        </IconButton>
      </Box>

      <Box sx={dotsRowStyles} role="tablist" aria-label="Banner slides">
        {Array.from({ length: total }).map((_, idx) => (
          <Box
            key={idx}
            component="button"
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            aria-label={`Slide ${idx + 1} of ${total}`}
            onClick={() => onSelect(idx)}
            sx={getDotStyles(idx === activeIndex)}
          />
        ))}
      </Box>

      <IconButton
        aria-label={isPaused ? 'Resume auto slide' : 'Pause auto slide'}
        onClick={onTogglePause}
        sx={arrowBtnStyles}
      >
        {isPaused ? <PlayArrowIcon fontSize="small" /> : <PauseIcon fontSize="small" />}
      </IconButton>
    </Box>
  );
});
