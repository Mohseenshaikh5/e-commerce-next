export interface HeroProductConfig {
  id: string;
  name: string;
  slug: string;
  image: string;
  glbPath?: string;
  size?: [number, number];
  selfSpinSpeed?: number;
  tintColor?: string;
}

export interface Hero3DConfig {
  centerModel: {
    glbPath: string | null;
    usePlaceholderIfMissing: boolean;
    scale: number;
    position: [number, number, number];
    autoRotateSpeed: number;
    floatSpeed: number;
    floatIntensity: number;
    floatingRange: [number, number];
  };
  orbit: {
    radius: number;
    speed: number; // radians per second (~0.314 rad/s = 20s per full rotation)
    tiltAngle: number;
    yWaveAmplitude: number;
    hoverPause: boolean;
  };
  products: HeroProductConfig[];
  mobile: {
    maxProducts: number;
    disableShadows: boolean;
    dpr: [number, number];
  };
  desktop: {
    dpr: [number, number];
  };
}

export const hero3dConfig: Hero3DConfig = {
  centerModel: {
    // When you have a custom GLB, place it in /public/models/hero-model.glb and set glbPath below.
    // If the file does not exist, the scene automatically renders a procedural luxury cosmetic bottle!
    glbPath: '/models/hero-model.glb',
    usePlaceholderIfMissing: true,
    scale: 1.35,
    position: [0, -0.2, 0],
    autoRotateSpeed: 0.5,
    floatSpeed: 1.8,
    floatIntensity: 0.5,
    floatingRange: [-0.06, 0.06],
  },
  orbit: {
    radius: 2.35,
    speed: 0.314, // ~20 seconds for one complete 360° turn
    tiltAngle: 0.14, // Subtle tilt for isometric depth
    yWaveAmplitude: 0.12, // Organic floating oscillation
    hoverPause: true,
  },
  products: [
    {
      id: 'prod-1',
      name: 'Velvet Matte Lipstick',
      slug: 'velvet-matte-lipstick',
      image: '/images/hero3d/01_lipstick.png',
      // glbPath: '/models/products/lipstick.glb', // Uncomment when adding real .glb
      size: [0.55, 0.95],
      selfSpinSpeed: 0.75,
      tintColor: '#B5485D',
    },
    {
      id: 'prod-2',
      name: 'Vitamin C Brightening Serum',
      slug: 'vitamin-c-brightening-serum',
      image: '/images/hero3d/02_vitamin_c_serum.png',
      // glbPath: '/models/products/serum.glb',
      size: [0.45, 0.95],
      selfSpinSpeed: 0.7,
      tintColor: '#E89858',
    },
    {
      id: 'prod-3',
      name: 'Hydra Gel Moisturiser',
      slug: 'hydra-gel-moisturiser',
      image: '/images/hero3d/03_hydra_gel_moisturiser.png',
      // glbPath: '/models/products/cream.glb',
      size: [0.85, 0.8],
      selfSpinSpeed: 0.65,
      tintColor: '#6B8E83',
    },
    {
      id: 'prod-4',
      name: 'Daily Sunscreen SPF 50',
      slug: 'daily-sunscreen-spf-50',
      image: '/images/hero3d/04_sunscreen_spf50.png',
      // glbPath: '/models/products/sunscreen.glb',
      size: [0.45, 0.95],
      selfSpinSpeed: 0.75,
      tintColor: '#E5A93B',
    },
    {
      id: 'prod-5',
      name: 'Niacinamide 10% Serum',
      slug: 'niacinamide-10-serum',
      image: '/images/hero3d/05_niacinamide_serum.png',
      // glbPath: '/models/products/niacinamide.glb',
      size: [0.42, 0.95],
      selfSpinSpeed: 0.7,
      tintColor: '#9B6B8E',
    },
    {
      id: 'prod-6',
      name: 'Rose Cream Blush',
      slug: 'rose-cream-blush',
      image: '/images/hero3d/06_rose_cream_blush.png',
      // glbPath: '/models/products/blush.glb',
      size: [0.85, 0.65],
      selfSpinSpeed: 0.6,
      tintColor: '#C46D7D',
    },
    {
      id: 'prod-7',
      name: 'Gentle Foaming Cleanser',
      slug: 'gentle-foaming-cleanser',
      image: '/images/hero3d/07_foaming_cleanser.png',
      // glbPath: '/models/products/cleanser.glb',
      size: [0.42, 0.95],
      selfSpinSpeed: 0.65,
      tintColor: '#4C6657',
    },
  ],
  mobile: {
    maxProducts: 3,
    disableShadows: true,
    dpr: [1, 1.25],
  },
  desktop: {
    dpr: [1, 1.5],
  },
};

