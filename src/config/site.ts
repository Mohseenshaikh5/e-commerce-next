export const siteConfig = {
  name: 'Glow',
  workingName: 'Glow',
  tagline: 'Skincare, makeup and fragrance, delivered to your door.',
  description:
    'Skin that glows. Colour that stays. Skincare, makeup and fragrance in one place. Pick a shade, build a routine, and get it delivered to your door.',
  url: 'https://glow-cosmetics.example.com',
  ogImage: '/images/og-image.jpg',

  // Commerce & Policy Placeholders (centralized for single-source updates)
  commerce: {
    currencySymbol: '₹',
    currencyCode: 'INR',
    freeShippingThreshold: 500,
    standardShippingFee: 50,
    codAvailable: true,
    codFee: 0,
    returnsAcceptedDays: 15,
    estimatedDeliveryDays: '3–5 business days',
    expressDeliveryDays: '1–2 business days',
    taxInclusive: true,
  },

  welcomeOffer: {
    code: 'GLOW20',
    discountPercent: 20,
    badgeText: 'WELCOME OFFER',
    headline: 'Get 20% off your first order',
    subtext: 'Create an account and use the code at checkout.',
  },

  socials: {
    instagram: 'https://instagram.com/glowbeauty',
    twitter: 'https://twitter.com/glowbeauty',
    youtube: 'https://youtube.com/glowbeauty',
  },

  contact: {
    email: 'care@glowcosmetics.com',
    phone: '+91 98765 43210',
    hours: 'Mon – Sat, 9:00 AM – 7:00 PM IST',
  },

  trustBadges: [
    {
      title: 'Free shipping',
      subtitle: 'On eligible orders',
      icon: 'shipping',
    },
    {
      title: 'Authentic products',
      subtitle: 'Sourced from brands',
      icon: 'authentic',
    },
    {
      title: 'Easy returns',
      subtitle: 'Simple return requests',
      icon: 'returns',
    },
    {
      title: 'Secure payments',
      subtitle: 'UPI, cards, COD',
      icon: 'security',
    },
  ],

  navLinks: [
    { label: 'Shop', href: '/shop' },
    { label: 'Skincare', href: '/shop/skincare' },
    { label: 'Makeup', href: '/shop/makeup' },
    { label: 'Hair', href: '/shop/hair-care' },
    { label: 'Fragrance', href: '/shop/fragrance' },
    { label: 'Offers', href: '/shop?sale=true', highlight: true },
  ],

  concerns: [
    'Acne and blemishes',
    'Dark spots',
    'Dryness',
    'Sun protection',
    'Fine lines',
    'Dullness',
    'Sensitive skin',
  ],

  skinTypes: ['Oily', 'Dry', 'Combination', 'Sensitive'],

  footerLinks: {
    shop: [
      { label: 'Skincare', href: '/shop/skincare' },
      { label: 'Makeup', href: '/shop/makeup' },
      { label: 'Hair care', href: '/shop/hair-care' },
      { label: 'Fragrance', href: '/shop/fragrance' },
      { label: 'Offers', href: '/shop?sale=true' },
    ],
    help: [
      { label: 'Track your order', href: '/account/orders' },
      { label: 'Shipping', href: '/shipping' },
      { label: 'Returns and refunds', href: '/returns' },
      { label: 'FAQs', href: '/faqs' },
      { label: 'Contact us', href: '/contact' },
    ],
    company: [
      { label: 'About Glow', href: '/about' },
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms of use', href: '/terms' },
      { label: 'Instagram', href: 'https://instagram.com' },
    ],
  },
} as const;

export type SiteConfig = typeof siteConfig;

