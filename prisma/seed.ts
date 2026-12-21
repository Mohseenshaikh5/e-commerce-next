import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {
  Prisma,
  PrismaClient,
  UserRole,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  CouponDiscountType,
  ReviewStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';

const seedDatasourceUrl =
  process.env.DATABASE_URL_UNPOOLED?.trim() || process.env.DATABASE_URL?.trim();

const prisma = new PrismaClient(
  seedDatasourceUrl ? { datasourceUrl: seedDatasourceUrl } : undefined
);

const SEED_TX_OPTIONS = {
  maxWait: 10_000,
  timeout: 30_000,
};

const PLACEHOLDER_PASSWORDS = new Set([
  'adminpassword@123',
  'password@123',
  'password123',
  'admin@123',
  'changeme',
  '12345678',
  'qwerty123',
]);

function validateSeedOwnerCredentials(env: NodeJS.ProcessEnv): {
  ownerEmail: string;
  ownerPassword: string;
  isProduction: boolean;
} {
  const isProduction = env.NODE_ENV === 'production';
  const rawEmail = env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  const rawPassword = env.SEED_OWNER_PASSWORD;

  if (isProduction) {
    if (!rawEmail || !rawPassword) {
      throw new Error(
        'SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD must be explicitly set before seeding in production.'
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      throw new Error('SEED_OWNER_EMAIL must be a valid email address.');
    }
    const lowerPass = rawPassword.trim().toLowerCase();
    const hasComplexity =
      rawPassword.length >= 10 &&
      /[A-Z]/.test(rawPassword) &&
      /[a-z]/.test(rawPassword) &&
      /[0-9]/.test(rawPassword);

    if (PLACEHOLDER_PASSWORDS.has(lowerPass) || !hasComplexity) {
      throw new Error(
        'SEED_OWNER_PASSWORD must be at least 10 characters with uppercase, lowercase, and a number, and cannot be a placeholder password.'
      );
    }
  }

  return {
    ownerEmail: rawEmail || 'owner@glowandco.com',
    ownerPassword: rawPassword || 'AdminPassword@123',
    isProduction,
  };
}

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

export async function seedDatabase(
  client: PrismaClient = prisma,
  env: NodeJS.ProcessEnv = process.env
) {
  console.log('🌱 Starting database seed...');

  // Validate OWNER configuration upfront before any database writes
  const { ownerEmail, ownerPassword, isProduction } = validateSeedOwnerCredentials(env);
  const seedDemoData = !isProduction || env.SEED_DEMO_DATA === 'true';

  // 1. Seed Store Settings (Single Row)
  console.log('📦 Seeding StoreSettings...');
  await client.storeSettings.upsert({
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

  // 2. Seed Single OWNER User atomically (handles concurrent seed runs without duplicates)
  const ownerHash = await bcrypt.hash(ownerPassword, 12);
  let ownerOutcome: 'preserved' | 'promoted' | 'created' = 'created';
  let ownerResolvedEmail = ownerEmail;

  try {
    await client.$transaction(
      async (tx) => {
        const existingOwner = await tx.user.findFirst({
          where: { role: UserRole.OWNER, deletedAt: null },
          select: { id: true, email: true },
        });

        if (existingOwner) {
          ownerOutcome = 'preserved';
          ownerResolvedEmail = existingOwner.email;
          return;
        }

        const existingByEmail = await tx.user.findUnique({
          where: { email: ownerEmail },
          select: { id: true },
        });

        if (existingByEmail) {
          await tx.user.update({
            where: { id: existingByEmail.id },
            data: { role: UserRole.OWNER, deletedAt: null },
          });
          ownerOutcome = 'promoted';
          return;
        }

        await tx.user.create({
          data: {
            email: ownerEmail,
            name: 'Store Owner',
            passwordHash: ownerHash,
            role: UserRole.OWNER,
            phone: '+91 98765 00000',
          },
        });
        ownerOutcome = 'created';
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'P2002' || code === 'P2034') {
      const winner = await client.user.findFirst({
        where: { role: UserRole.OWNER, deletedAt: null },
        select: { email: true },
      });
      if (winner) {
        ownerOutcome = 'preserved';
        ownerResolvedEmail = winner.email;
      } else {
        throw err;
      }
    } else {
      throw err;
    }
  }

  console.log(`👤 OWNER account (${ownerResolvedEmail}): ${ownerOutcome}.`);

  const demoCustomerPassword = isProduction
    ? crypto.randomBytes(24).toString('hex')
    : 'Customer@123';
  const demoCustomerHash = await bcrypt.hash(demoCustomerPassword, isProduction ? 12 : 10);

  if (seedDemoData) {
    await client.$transaction(async (tx) => {
      const demoCustomer = await tx.user.upsert({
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

      const existingAddress = await tx.address.findFirst({
        where: { userId: demoCustomer.id },
      });
      if (!existingAddress) {
        await tx.address.create({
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
    }, SEED_TX_OPTIONS);
  }

  // 3. Seed Categories (never overwrites existing category edits)
  const categoriesPath = path.resolve(process.cwd(), 'src/data/categories.json');
  const categoriesData: JsonCategory[] = JSON.parse(fs.readFileSync(categoriesPath, 'utf8'));
  const categoryMap = new Map<string, string>();

  await client.$transaction(async (tx) => {
    for (let i = 0; i < categoriesData.length; i++) {
      const cat = categoriesData[i];
      const category = await tx.category.upsert({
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
  }, SEED_TX_OPTIONS);
  console.log(`✅ Seeded ${categoriesData.length} categories.`);

  // 4. Seed Products, Images, Variants & Inventory atomically per product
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

    await client.$transaction(async (tx) => {
      const product = await tx.product.upsert({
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
        const existingImageCount = await tx.productImage.count({
          where: { productId: product.id },
        });
        if (existingImageCount === 0) {
          await tx.productImage.create({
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
          const variant = await tx.productVariant.upsert({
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

          await tx.inventory.upsert({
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
        const variant = await tx.productVariant.upsert({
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

        await tx.inventory.upsert({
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
    }, SEED_TX_OPTIONS);
  }
  console.log(`✅ Seeded ${productsData.length} products.`);

  // 5. Seed Coupons (never overwrites existing coupon settings)
  const couponsPath = path.resolve(process.cwd(), 'src/data/coupons.json');
  const couponsData: JsonCoupon[] = JSON.parse(fs.readFileSync(couponsPath, 'utf8'));

  await client.$transaction(async (tx) => {
    for (const c of couponsData) {
      await tx.coupon.upsert({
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
  }, SEED_TX_OPTIONS);
  console.log(`✅ Seeded ${couponsData.length} coupons.`);

  if (seedDemoData) {
    // 6. Seed Reviews (skip duplicates by title + reviewerName + productId)
    const reviewsPath = path.resolve(process.cwd(), 'src/data/reviews.json');
    const reviewsData: JsonReview[] = JSON.parse(fs.readFileSync(reviewsPath, 'utf8'));

    await client.$transaction(async (tx) => {
      for (const rev of reviewsData) {
        const dbProd = jsonProdIdToDb.get(rev.productId);
        if (!dbProd) continue;

        const existingRev = await tx.review.findFirst({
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

          await tx.review.create({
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
    }, SEED_TX_OPTIONS);
    console.log(`✅ Seeded ${reviewsData.length} reviews.`);

    // 7. Seed Orders & Customer Accounts atomically
    const ordersPath = path.resolve(process.cwd(), 'src/data/orders.json');
    const ordersData: JsonOrder[] = JSON.parse(fs.readFileSync(ordersPath, 'utf8'));

    for (const ord of ordersData) {
      const orderNumber = ord.id.replace(/^#/, '');
      const normalizedCustomerEmail = ord.customer.email.trim().toLowerCase();

      await client.$transaction(async (tx) => {
        const existingOrder = await tx.order.findUnique({
          where: { orderNumber },
        });

        const customerUser = await tx.user.upsert({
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

          await tx.order.create({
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
      }, SEED_TX_OPTIONS);
    }
    console.log(`✅ Seeded ${ordersData.length} orders.`);
  } else {
    console.log('ℹ️ Skipping demo customers, reviews, and sample orders in production mode.');
  }

  // 8. Seed Initial Hero Banners (if none exist)
  await client.$transaction(async (tx) => {
    const existingBannersCount = await tx.heroBanner.count();
    if (existingBannersCount === 0) {
      await tx.heroBanner.createMany({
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
  }, SEED_TX_OPTIONS);

  console.log('🎉 Database seed completed successfully!');
}

if (!process.env.VITEST) {
  seedDatabase()
    .catch((e) => {
      console.error('❌ Error during database seeding:', e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
