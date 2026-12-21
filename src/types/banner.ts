export type BannerGradientTheme =
  | 'rose'
  | 'peach'
  | 'berry'
  | 'lavender'
  | 'emerald';

export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  badgeText?: string;
  imageUrl: string;
  ctaText: string;
  ctaUrl: string;
  backTitle?: string;
  backDescription?: string;
  gradientTheme: BannerGradientTheme;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface BannerFormPayload {
  title: string;
  subtitle: string;
  badgeText?: string;
  imageUrl: string;
  ctaText: string;
  ctaUrl: string;
  backTitle?: string;
  backDescription?: string;
  gradientTheme: BannerGradientTheme;
  isActive: boolean;
  startsAt?: string | null;
  endsAt?: string | null;
  displayOrder: number;
}
