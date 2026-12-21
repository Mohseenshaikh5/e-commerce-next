'use client';

import * as React from 'react';
import { Box } from '@mui/material';
import { FlipCard } from './FlipCard';
import { BannerControls } from './BannerControls';
import { useHeroBanner } from './useHeroBanner';
import type { HeroBannerProps } from './HeroBanner.types';
import { heroSectionStyles } from './HeroBanner.styles';

export const HeroBanner = React.memo(function HeroBanner({
  initialBanners,
  sx,
}: HeroBannerProps) {
  const {
    banners,
    activeBanner,
    activeIndex,
    isFlipped,
    isPaused,
    setIsHovering,
    handleNext,
    handlePrev,
    handleSelect,
    handleToggleFlip,
    handleTogglePause,
    handleOpenSkinQuiz,
  } = useHeroBanner(initialBanners);

  const touchStartX = React.useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || banners.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 45) {
      if (diff > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
  };

  return (
    <Box
      component="section"
      aria-label="Featured beauty promotions"
      sx={[heroSectionStyles, ...(Array.isArray(sx) ? sx : [sx])]}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') handleNext();
        if (e.key === 'ArrowLeft') handlePrev();
      }}
    >
      <FlipCard
        banner={activeBanner}
        isFlipped={isFlipped}
        onToggleFlip={handleToggleFlip}
        onOpenSkinQuiz={handleOpenSkinQuiz}
        priority={activeIndex === 0}
      />

      <BannerControls
        total={banners.length}
        activeIndex={activeIndex}
        isPaused={isPaused}
        onPrev={handlePrev}
        onNext={handleNext}
        onSelect={handleSelect}
        onTogglePause={handleTogglePause}
      />
    </Box>
  );
});
