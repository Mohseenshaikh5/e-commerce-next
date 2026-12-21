import fs from 'fs';
import path from 'path';
import {
  PrismaClient,
  UserRole,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  CouponDiscountType,
  ReviewStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

interface JsonCategory {
  id: string;
  slug: string;
  name: string;
  description?: string;
  tintBg?: string;
  illustrationType?: string;
}

interface JsonShade {
  id: string;
  name: string;
  hex: string;
  inStock?: boolean;
}

interface JsonProduct {
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  subtitle?: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  description: string;
  howToUse?: string;
  ingredients?: string;
  shippingReturns?: string;
  rating?: number;
  reviewCount?: number;
  badge?: string;
  tintBg?: string;
  illustrationType?: string;
  shades?: JsonShade[];
  concerns?: string[];
  skinTypes?: string[];
  stockCount?: number;
  isBestseller?: boolean;
  isNew?: boolean;
  weightOrVolume?: string;
  image?: string;
}

interface JsonCoupon {
  code: string;
  discountPercent: number;
  maxDiscount?: number;
  minOrderAmount?: number;
  description: string;
  isActive: boolean;
}

interface JsonReview {
  id: string;
  productId: string;
  productName: string;
  reviewerName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verifiedBuyer: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

interface JsonOrderItem {
  id: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  shade?: { id: string; name: string; hex: string };
  image?: string;
}

interface JsonOrder {
  id: string;
  customer: {
    fullName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    fullName: string;
    pincode: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
  };
  items: JsonOrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  codFee: number;
  total: number;
  paymentMethod: 'upi' | 'card' | 'netbanking' | 'cod';
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  couponCode?: string;
  createdAt: string;
  estimatedDelivery: string;
  trackingNumber?: string;
}

function mapOrderStatus(status: JsonOrder['status']): OrderStatus {
  switch (status) {
    case 'Shipped':
      return OrderStatus.SHIPPED;
    case 'Delivered':
      return OrderStatus.DELIVERED;
    case 'Cancelled':
      return OrderStatus.CANCELLED;
    default:
      return OrderStatus.PLACED;
  }
}

function mapPaymentMethod(method: JsonOrder['paymentMethod']): PaymentMethod {
  switch (method) {
    case 'upi':
      return PaymentMethod.UPI;
    case 'card':
      return PaymentMethod.CARD;
    case 'netbanking':
      return PaymentMethod.NETBANKING;
    default:
      return PaymentMethod.COD;
  }
}

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Seed Store Settings (Single Row)
  console.log('📦 Seeding StoreSettings...');
  await prisma.storeSettings.upsert({
    where: { id: 'default-store-settings' },
    update: {},
    create: {
      id: 'default-store-settings',
      name: 'Glow & Co.',
      tagline: 'Skin that glows. Colour that stays.',
      currency: 'INR',
      currencySymbol: '₹',
      codEnabled: true,
      freeShippingThresholdPaise: 99900, // ₹999
      standardShippingFeePaise: 9900,   // ₹99
      supportEmail: 'support@glowandco.com',
      supportPhone: '+91 98765 43210',
      announcementBarText: 'Free shipping above ₹999 · Cash on delivery available · Easy returns',
      heroHeading: 'Skin that glows.\nColour that stays.',
      welcomeOfferPercent: 20,
    },
  });

  // 2. Seed Single OWNER User (never creates duplicate OWNER accounts or overwrites existing credentials)
  const isProduction = process.env.NODE_ENV === 'production';
  const rawOwnerEmail = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  const rawOwnerPassword = process.env.SEED_OWNER_PASSWORD;

  if (isProduction) {
    if (!rawOwnerEmail || !rawOwnerPassword) {
      throw new Error(
        'SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD must be explicitly set before seeding in production.'
      );
    }
    if (rawOwnerPassword === 'AdminPassword@123' || rawOwnerPassword.length < 8) {
      throw new Error(
        'SEED_OWNER_PASSWORD must be changed from the default placeholder and be at least 8 characters.'
      );
    }
  }

  const ownerEmail = rawOwnerEmail || 'owner@glowandco.com';
  const ownerPassword = rawOwnerPassword || 'AdminPassword@123';

  const existingOwner = await prisma.user.findFirst({
    where: { role: UserRole.OWNER, deletedAt: null },
    select: { id: true, email: true },
  });

  if (existingOwner) {
    console.log(`👤 Existing OWNER account preserved (${existingOwner.email}); skipping duplicate creation.`);
  } else {
    const existingByEmail = await prisma.user.findUnique({
      where: { email: ownerEmail },
      select: { id: true },
    });

    if (existingByEmail) {
      await prisma.user.update({
        where: { id: existingByEmail.id },
        data: { role: UserRole.OWNER, deletedAt: null },
      });
      console.log(`👤 Promoted existing user (${ownerEmail}) to OWNER without overwriting credentials.`);
    } else {
      const ownerHash = await bcrypt.hash(ownerPassword, 12);
      await prisma.user.create({
        data: {
          email: ownerEmail,
          name: 'Store Owner',
          passwordHash: ownerHash,
          role: UserRole.OWNER,
          phone: '+91 98765 00000',
        },
      });
      console.log(`👤 Created initial OWNER account (${ownerEmail}).`);
    }
  }

  const demoCustomerHash = await bcrypt.hash('Customer@123', 10);
  const demoCustomer = await prisma.user.upsert({
    where: { email: 'aisha.k@example.com' },
    update: {},
    create: {
      email: 'aisha.k@example.com',
      name: 'Aisha Kapoor',
      passwordHash: demoCustomerHash,
      role: UserRole.CUSTOMER,
      phone: '9876543210',
    },
  });

  const existingAddress = await prisma.address.findFirst({
    where: { userId: demoCustomer.id },
  });
  if (!existingAddress) {
    await prisma.address.create({
      data: {
        userId: demoCustomer.id,
        fullName: 'Aisha Kapoor',
        phone: '9876543210',
        addressLine1: 'Flat 402, Rosewood Apartments, Connaught Place',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110001',
        isDefault: true,
      },
    });
  }

  // 3. Seed Categories
  const categoriesPath = path.resolve(process.cwd(), 'src/data/categories.json');
  const categoriesData: JsonCategory[] = JSON.parse(fs.readFileSync(categoriesPath, 'utf8'));
  const categoryMap = new Map<string, string>();

  for (let i = 0; i < categoriesData.length; i++) {
    const cat = categoriesData[i];
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        tintBg: cat.tintBg,
        illustrationType: cat.illustrationType,
        sortOrder: i,
      },
    });
    categoryMap.set(cat.slug, category.id);
  }
  console.log(`✅ Seeded ${categoriesData.length} categories.`);

  // 4. Seed Products, Images, Variants & Inventory
  const productsPath = path.resolve(process.cwd(), 'src/data/products.json');
  const productsData: JsonProduct[] = JSON.parse(fs.readFileSync(productsPath, 'utf8'));

  // Maps legacy JSON productId ("prod-1") -> DB Product + default variant lookup
  const jsonProdIdToDb = new Map<
    string,
    { id: string; slug: string; image?: string; variantByShadeId: Map<string, { id: string; sku: string; title: string }>; defaultVariant: { id: string; sku: string; title: string } }
  >();

  for (const prod of productsData) {
    const categoryId = categoryMap.get(prod.categorySlug);
    if (!categoryId) {
      console.warn(`⚠️ Category slug "${prod.categorySlug}" not found for "${prod.name}"`);
      continue;
    }

    const pricePaise = Math.round(prod.price * 100);
    const compareAtPricePaise = prod.originalPrice
      ? Math.round(prod.originalPrice * 100)
      : null;

    const product = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {},
      create: {
        name: prod.name,
        slug: prod.slug,
        subtitle: prod.subtitle,
        description: prod.description,
        howToUse: prod.howToUse,
        ingredients: prod.ingredients,
        shippingReturns: prod.shippingReturns,
        badge: prod.badge,
        rating: prod.rating || 0,
        reviewCount: prod.reviewCount || 0,
        tintBg: prod.tintBg,
        illustrationType: prod.illustrationType,
        concerns: prod.concerns || [],
        skinTypes: prod.skinTypes || [],
        isBestseller: Boolean(prod.isBestseller),
        isNew: Boolean(prod.isNew),
        weightOrVolume: prod.weightOrVolume,
        categoryId,
      },
    });

    if (prod.image) {
      const existingImage = await prisma.productImage.findFirst({
        where: { productId: product.id, url: prod.image },
      });
      if (!existingImage) {
        await prisma.productImage.create({
          data: {
            productId: product.id,
            url: prod.image,
            altText: prod.name,
            sortOrder: 0,
          },
        });
      }
    }

    const variantByShadeId = new Map<string, { id: string; sku: string; title: string }>();
    let defaultVariant: { id: string; sku: string; title: string } | null = null;

    if (prod.shades && prod.shades.length > 0) {
      for (let index = 0; index < prod.shades.length; index++) {
        const shade = prod.shades[index];
        const sku = `${prod.slug}-${shade.id}`.toUpperCase();
        const variant = await prisma.productVariant.upsert({
          where: { sku },
          update: {},
          create: {
            productId: product.id,
            sku,
            title: shade.name,
            pricePaise,
            compareAtPricePaise,
            options: { shade: { id: shade.id, name: shade.name, hex: shade.hex } },
            isDefault: index === 0,
          },
        });

        await prisma.inventory.upsert({
          where: { variantId: variant.id },
          update: {},
          create: {
            variantId: variant.id,
            quantity: shade.inStock !== false ? (prod.stockCount ?? 10) : 0,
            reservedQuantity: 0,
            lowStockThreshold: 5,
          },
        });

        const vInfo = { id: variant.id, sku: variant.sku, title: variant.title };
        variantByShadeId.set(shade.id, vInfo);
        if (index === 0) defaultVariant = vInfo;
      }
    } else {
      const sku = `${prod.slug}-DEFAULT`.toUpperCase();
      const variant = await prisma.productVariant.upsert({
        where: { sku },
        update: {},
        create: {
          productId: product.id,
          sku,
          title: 'Standard',
          pricePaise,
          compareAtPricePaise,
          isDefault: true,
        },
      });

      await prisma.inventory.upsert({
        where: { variantId: variant.id },
        update: {},
        create: {
          variantId: variant.id,
          quantity: prod.stockCount ?? 20,
          reservedQuantity: 0,
          lowStockThreshold: 5,
        },
      });

      defaultVariant = { id: variant.id, sku: variant.sku, title: variant.title };
    }

    if (defaultVariant) {
      jsonProdIdToDb.set(prod.id, {
        id: product.id,
        slug: product.slug,
        image: prod.image,
        variantByShadeId,
        defaultVariant,
      });
    }
  }
  console.log(`✅ Seeded ${productsData.length} products.`);

  // 5. Seed Coupons
  const couponsPath = path.resolve(process.cwd(), 'src/data/coupons.json');
  const couponsData: JsonCoupon[] = JSON.parse(fs.readFileSync(couponsPath, 'utf8'));

  for (const c of couponsData) {
    await prisma.coupon.upsert({
      where: { code: c.code.toUpperCase() },
      update: {},
      create: {
        code: c.code.toUpperCase(),
        description: c.description,
        discountType: CouponDiscountType.PERCENTAGE,
        discountValue: c.discountPercent,
        minOrderAmountPaise: c.minOrderAmount ? Math.round(c.minOrderAmount * 100) : null,
        maxDiscountPaise: c.maxDiscount ? Math.round(c.maxDiscount * 100) : null,
        isActive: c.isActive,
      },
    });
  }
  console.log(`✅ Seeded ${couponsData.length} coupons.`);

  // 6. Seed Reviews (skip duplicates by title + reviewerName + productId)
  const reviewsPath = path.resolve(process.cwd(), 'src/data/reviews.json');
  const reviewsData: JsonReview[] = JSON.parse(fs.readFileSync(reviewsPath, 'utf8'));

  for (const rev of reviewsData) {
    const dbProd = jsonProdIdToDb.get(rev.productId);
    if (!dbProd) continue;

    const existingRev = await prisma.review.findFirst({
      where: {
        productId: dbProd.id,
        reviewerName: rev.reviewerName,
        title: rev.title,
      },
    });

    if (!existingRev) {
      const status =
        rev.status === 'approved'
          ? ReviewStatus.APPROVED
          : rev.status === 'rejected'
          ? ReviewStatus.REJECTED
          : ReviewStatus.PENDING;

      await prisma.review.create({
        data: {
          productId: dbProd.id,
          reviewerName: rev.reviewerName,
          rating: rev.rating,
          title: rev.title,
          comment: rev.comment,
          verifiedBuyer: rev.verifiedBuyer,
          status,
          createdAt: new Date(rev.date),
        },
      });
    }
  }
  console.log(`✅ Seeded ${reviewsData.length} reviews.`);

  // 7. Seed Orders & Customer Accounts
  const ordersPath = path.resolve(process.cwd(), 'src/data/orders.json');
  const ordersData: JsonOrder[] = JSON.parse(fs.readFileSync(ordersPath, 'utf8'));

  for (const ord of ordersData) {
    const orderNumber = ord.id.replace(/^#/, '');
    const existingOrder = await prisma.order.findUnique({
      where: { orderNumber },
    });

    // Ensure customer user exists for directory (normalize email)
    const normalizedCustomerEmail = ord.customer.email.trim().toLowerCase();
    const customerUser = await prisma.user.upsert({
      where: { email: normalizedCustomerEmail },
      update: {},
      create: {
        email: normalizedCustomerEmail,
        name: ord.customer.fullName,
        phone: ord.customer.phone,
        passwordHash: demoCustomerHash,
        role: UserRole.CUSTOMER,
      },
    });

    if (!existingOrder) {
      const orderStatus = mapOrderStatus(ord.status);
      const paymentMethod = mapPaymentMethod(ord.paymentMethod);
      const createdAt = new Date(ord.createdAt);

      await prisma.order.create({
        data: {
          orderNumber,
          userId: customerUser.id,
          status: orderStatus,
          subtotalPaise: Math.round(ord.subtotal * 100),
          discountPaise: Math.round((ord.discount || 0) * 100),
          shippingFeePaise: Math.round((ord.shippingFee || 0) * 100),
          codFeePaise: Math.round((ord.codFee || 0) * 100),
          totalAmountPaise: Math.round(ord.total * 100),
          paymentMethod,
          couponCode: ord.couponCode,
          customerName: ord.customer.fullName,
          customerEmail: normalizedCustomerEmail,
          customerPhone: ord.customer.phone,
          shippingAddress: ord.shippingAddress,
          trackingNumber: ord.trackingNumber,
          createdAt,
          items: {
            create: ord.items.map((item) => {
              const dbProd = jsonProdIdToDb.get(item.productId);
              const matchedVariant = item.shade
                ? dbProd?.variantByShadeId.get(item.shade.id) || dbProd?.defaultVariant
                : dbProd?.defaultVariant;
              const pricePaise = Math.round(item.price * 100);
              return {
                variantId: matchedVariant?.id,
                productTitle: item.name,
                variantTitle: item.shade?.name || matchedVariant?.title || 'Standard',
                sku: matchedVariant?.sku || `${item.slug}-DEFAULT`.toUpperCase(),
                pricePaise,
                quantity: item.quantity,
                totalPaise: pricePaise * item.quantity,
                thumbnailUrl: dbProd?.image || item.image,
              };
            }),
          },
          statusHistory: {
            create: {
              status: orderStatus,
              note: 'Seeded initial order state',
              createdAt,
            },
          },
          payments: {
            create: {
              amountPaise: Math.round(ord.total * 100),
              method: paymentMethod,
              status:
                orderStatus === OrderStatus.DELIVERED || paymentMethod !== PaymentMethod.COD
                  ? PaymentStatus.CAPTURED
                  : PaymentStatus.PENDING,
              capturedAt:
                orderStatus === OrderStatus.DELIVERED || paymentMethod !== PaymentMethod.COD
                  ? createdAt
                  : null,
            },
          },
        },
      });
    }
  }
  console.log(`✅ Seeded ${ordersData.length} orders.`);

  // 8. Seed Initial Hero Banners (if none exist)
  const existingBannersCount = await prisma.heroBanner.count();
  if (existingBannersCount === 0) {
    await prisma.heroBanner.createMany({
      data: [
        {
          title: 'Skin that glows.\nColour that stays.',
          subtitle:
            'Velvet Matte pigments & barrier-loving ceramides formulated for effortless everyday radiance.',
          badgeText: 'NEW SEASON · SKIN-FIRST MAKEUP',
          imageUrl: '/images/products/01_velvet_matte_lipstick.png',
          ctaText: 'Shop Velvet Matte',
          ctaUrl: '/shop/makeup',
          backTitle: '12 Inclusive Shades · Weightless Wear',
          backDescription:
            'Enriched with cold-pressed rosehip oil and vitamin E. Enjoy 20% off your first ritual with code GLOW20.',
          gradientTheme: 'rose',
          isActive: true,
          displayOrder: 0,
        },
        {
          title: '15% Vitamin C\nMorning Radiance',
          subtitle:
            'Clinical-grade L-ascorbic serum paired with ferulic antioxidants to visibly brighten dull skin in 14 days.',
          badgeText: 'BESTSELLER FORMULA · DERM TESTED',
          imageUrl: '/images/products/02_vitamin_c_brightening_serum.png',
          ctaText: 'Shop Brightening Serums',
          ctaUrl: '/shop/skincare',
          backTitle: 'pH-Balanced 3.5 Glow Elixir',
          backDescription:
            'Zero sticky residue, vegan & cruelty-free. Pairs seamlessly under mineral SPF 50.',
          gradientTheme: 'peach',
          isActive: true,
          displayOrder: 1,
        },
        {
          title: 'Invisible SPF 50+\nZero White Cast',
          subtitle:
            'Weightless gel-cream broad-spectrum sun shield infused with hyaluronic acid and soothing centella.',
          badgeText: 'SUMMER ESSENTIAL · UVA / UVB PA++++',
          imageUrl: '/images/products/04_daily_sunscreen_spf50.png',
          ctaText: 'Explore Sun Care',
          ctaUrl: '/shop?concerns=Sun+Protection',
          backTitle: 'Sweat-Resistant Silk Finish',
          backDescription:
            'Non-comedogenic formula designed for humid climates and glowing under makeup.',
          gradientTheme: 'berry',
          isActive: true,
          displayOrder: 2,
        },
      ],
    });
    console.log('✅ Seeded 3 promotional Hero Banners.');
  }

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
