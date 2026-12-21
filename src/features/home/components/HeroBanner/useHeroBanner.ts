'use client';

import * as React from 'react';
import { useAppDispatch } from '@/store/hooks';
import { openSkinQuiz } from '@/features/ui/uiSlice';
import { useGetActiveBannersQuery } from '@/features/banners';
import type { HeroBanner } from '@/types/banner';

const FALLBACK_BANNER: HeroBanner = {
  id: 'default-hero',
  title: 'Skin that glows.\nColour that stays.',
  subtitle:
    'Skincare, makeup and fragrance formulated for effortless everyday radiance.',
  badgeText: 'NEW SEASON · SKIN-FIRST MAKEUP',
  imageUrl: '/images/products/01_velvet_matte_lipstick.png',
  ctaText: 'Shop Bestsellers',
  ctaUrl: '/shop?sort=popularity',
  backTitle: 'Curated Rituals · 20% Welcome Offer',
  backDescription:
    'Enjoy 20% off your first Glow ritual with promo code GLOW20 at checkout.',
  gradientTheme: 'rose',
  isActive: true,
  startsAt: null,
  endsAt: null,
  displayOrder: 0,
  createdAt: '',
  updatedAt: '',
};

export function useHeroBanner(initialBanners?: HeroBanner[]) {
  const dispatch = useAppDispatch();
  const { data: liveBanners } = useGetActiveBannersQuery();

  const banners = React.useMemo(() => {
    const source =
      liveBanners && liveBanners.length > 0
        ? liveBanners
        : initialBanners && initialBanners.length > 0
          ? initialBanners
          : [FALLBACK_BANNER];
    return source;
  }, [liveBanners, initialBanners]);

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isFlipped, setIsFlipped] = React.useState(false);
  const [isPaused, setIsPaused] = React.useState(false);
  const [isHovering, setIsHovering] = React.useState(false);

  // Keep activeIndex in bounds when banner list updates dynamically
  React.useEffect(() => {
    if (activeIndex >= banners.length) {
      setActiveIndex(0);
      setIsFlipped(false);
    }
  }, [banners.length, activeIndex]);

  const handleNext = React.useCallback(() => {
    setIsFlipped(false);
    setActiveIndex((prev) => (prev + 1) % banners.length);
  }, [banners.length]);

  const handlePrev = React.useCallback(() => {
    setIsFlipped(false);
    setActiveIndex((prev) => (prev - 1 + banners.length) % banners.length);
  }, [banners.length]);

  const handleSelect = React.useCallback((idx: number) => {
    setIsFlipped(false);
    setActiveIndex(idx);
  }, []);

  const handleToggleFlip = React.useCallback(() => {
    setIsFlipped((prev) => !prev);
  }, []);

  const handleTogglePause = React.useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleOpenSkinQuiz = React.useCallback(() => {
    dispatch(openSkinQuiz());
  }, [dispatch]);

  // Auto-slide every 6s unless paused, hovered, flipped, or single slide
  React.useEffect(() => {
    if (banners.length <= 1 || isPaused || isHovering || isFlipped) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length, isPaused, isHovering, isFlipped]);

  return {
    banners,
    activeBanner: banners[activeIndex] || FALLBACK_BANNER,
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
  };
}
