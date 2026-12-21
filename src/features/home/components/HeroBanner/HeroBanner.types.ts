import type { SxProps, Theme } from '@mui/material';
import type { HeroBanner as HeroBannerType } from '@/types/banner';

export interface HeroBannerProps {
  initialBanners?: HeroBannerType[];
  sx?: SxProps<Theme>;
}

export interface FlipCardProps {
  banner: HeroBannerType;
  isFlipped: boolean;
  onToggleFlip: () => void;
  onOpenSkinQuiz: () => void;
  priority?: boolean;
}

export interface BannerControlsProps {
  total: number;
  activeIndex: number;
  isPaused: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  onTogglePause: () => void;
}
