import 'server-only';
import { ProductStatus } from '@prisma/client';
import { prisma } from '../../db/prisma';
import { CategoryWithCount, ProductWithRelations } from './catalog.types';

const productInclude = {
  category: true,
  images: {
    orderBy: { sortOrder: 'asc' as const },
  },
  variants: {
    where: { deletedAt: null },
    orderBy: { isDefault: 'desc' as const },
    include: {
      inventory: true,
    },
  },
};

export class CatalogRepository {
  async findAllProducts(includeInactive = false): Promise<ProductWithRelations[]> {
    return prisma.product.findMany({
      where: {
        deletedAt: null,
        ...(includeInactive
          ? {}
          : {
              isPublished: true,
              status: ProductStatus.ACTIVE,
            }),
      },
      include: productInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findBestsellers(limit = 4): Promise<ProductWithRelations[]> {
    return prisma.product.findMany({
      where: {
        deletedAt: null,
        isPublished: true,
        status: ProductStatus.ACTIVE,
        OR: [{ isBestseller: true }, { badge: 'Bestseller' }],
      },
      include: productInclude,
      take: limit,
      orderBy: { rating: 'desc' },
    });
  }

  async findProductBySlugOrId(
    slugOrId: string,
    includeInactive = false
  ): Promise<ProductWithRelations | null> {
    return prisma.product.findFirst({
      where: {
        deletedAt: null,
        ...(includeInactive
          ? {}
          : {
              isPublished: true,
              status: ProductStatus.ACTIVE,
            }),
        OR: [{ slug: slugOrId }, { id: slugOrId }],
      },
      include: productInclude,
    });
  }

  async findVariantBySku(sku: string, excludeProductId?: string) {
    return prisma.productVariant.findFirst({
      where: {
        sku: sku.trim().toUpperCase(),
        deletedAt: null,
        ...(excludeProductId ? { productId: { not: excludeProductId } } : {}),
      },
    });
  }

  async findRelatedProducts(excludeProductId: string, limit = 4): Promise<ProductWithRelations[]> {
    return prisma.product.findMany({
      where: {
        deletedAt: null,
        isPublished: true,
        id: { not: excludeProductId },
      },
      include: productInclude,
      take: limit,
      orderBy: { rating: 'desc' },
    });
  }

  async findAllCategories(): Promise<CategoryWithCount[]> {
    return prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      include: {
        _count: {
          select: {
            products: {
              where: { deletedAt: null, isPublished: true },
            },
          },
        },
      },
    });
  }

  async findCategoryBySlugOrName(slugOrName: string) {
    return prisma.category.findFirst({
      where: {
        OR: [
          { slug: { equals: slugOrName, mode: 'insensitive' } },
          { name: { equals: slugOrName, mode: 'insensitive' } },
        ],
      },
      include: {
        _count: {
          select: {
            products: {
              where: { deletedAt: null, isPublished: true },
            },
          },
        },
      },
    });
  }

  async createCategory(data: { name: string; slug: string; description?: string }) {
    return prisma.category.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description || `${data.name} collection`,
        tintBg: '#F3E1DC',
        illustrationType: 'serum',
      },
    });
  }

  async createProductWithVariant(data: {
    categoryId: string;
    name: string;
    slug: string;
    sku: string;
    brand?: string;
    subtitle?: string;
    shortDescription?: string;
    description: string;
    howToUse?: string;
    ingredients?: string;
    shippingReturns?: string;
    badge?: string | null;
    tintBg?: string;
    illustrationType?: string;
    concerns: string[];
    skinTypes: string[];
    isFeatured: boolean;
    isBestseller: boolean;
    isNew: boolean;
    status: ProductStatus;
    isPublished: boolean;
    weightOrVolume?: string;
    pricePaise: number;
    compareAtPricePaise: number | null;
    stockCount: number;
    images: string[];
    imageAssets?: Array<{ url: string; publicId?: string | null }>;
  }): Promise<ProductWithRelations> {
    return prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          categoryId: data.categoryId,
          name: data.name,
          slug: data.slug,
          brand: data.brand || 'Glow & Co.',
          subtitle: data.subtitle || data.shortDescription || '',
          shortDescription: data.shortDescription || data.subtitle || '',
          description: data.description,
          howToUse: data.howToUse,
          ingredients: data.ingredients,
          shippingReturns: data.shippingReturns,
          badge: data.badge || undefined,
          tintBg: data.tintBg,
          illustrationType: data.illustrationType,
          concerns: data.concerns,
          skinTypes: data.skinTypes,
          isFeatured: data.isFeatured,
          isBestseller: data.isBestseller,
          isNew: data.isNew,
          status: data.status,
          isPublished: data.isPublished,
          weightOrVolume: data.weightOrVolume,
          rating: 4.8,
          reviewCount: 0,
        },
      });

      const resolvedImages =
        data.imageAssets && data.imageAssets.length > 0
          ? data.imageAssets
          : data.images.map((url) => ({ url, publicId: null as string | null }));

      if (resolvedImages.length > 0) {
        await tx.productImage.createMany({
          data: resolvedImages.map((img, idx) => ({
            productId: product.id,
            url: img.url,
            publicId: img.publicId || null,
            altText: data.name,
            sortOrder: idx,
          })),
        });
      }

      const variant = await tx.productVariant.create({
        data: {
          productId: product.id,
          sku: data.sku.toUpperCase(),
          title: 'Standard',
          pricePaise: data.pricePaise,
          compareAtPricePaise: data.compareAtPricePaise,
          isDefault: true,
        },
      });

      await tx.inventory.create({
        data: {
          variantId: variant.id,
          quantity: data.stockCount,
          reservedQuantity: 0,
          lowStockThreshold: 5,
        },
      });

      return tx.product.findUniqueOrThrow({
        where: { id: product.id },
        include: productInclude,
      });
    });
  }

  async updateProductWithVariant(
    productId: string,
    defaultVariantId: string | undefined,
    data: {
      categoryId?: string;
      name?: string;
      slug?: string;
      sku?: string;
      brand?: string;
      subtitle?: string;
      shortDescription?: string;
      description?: string;
      howToUse?: string;
      ingredients?: string;
      shippingReturns?: string;
      badge?: string | null;
      tintBg?: string;
      illustrationType?: string;
      concerns?: string[];
      skinTypes?: string[];
      isFeatured?: boolean;
      isBestseller?: boolean;
      isNew?: boolean;
      status?: ProductStatus;
      isPublished?: boolean;
      weightOrVolume?: string;
      pricePaise?: number;
      compareAtPricePaise?: number | null;
      stockCount?: number;
      images?: string[];
      imageAssets?: Array<{ url: string; publicId?: string | null }>;
    }
  ): Promise<ProductWithRelations> {
    return prisma.$transaction(async (tx) => {
      const updatedProd = await tx.product.update({
        where: { id: productId },
        data: {
          ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
          ...(data.name !== undefined && { name: data.name }),
          ...(data.slug !== undefined && { slug: data.slug }),
          ...(data.brand !== undefined && { brand: data.brand }),
          ...(data.subtitle !== undefined && { subtitle: data.subtitle }),
          ...(data.shortDescription !== undefined && {
            shortDescription: data.shortDescription,
          }),
          ...(data.description !== undefined && { description: data.description }),
          ...(data.howToUse !== undefined && { howToUse: data.howToUse }),
          ...(data.ingredients !== undefined && { ingredients: data.ingredients }),
          ...(data.shippingReturns !== undefined && {
            shippingReturns: data.shippingReturns,
          }),
          ...(data.badge !== undefined && { badge: data.badge || null }),
          ...(data.tintBg !== undefined && { tintBg: data.tintBg }),
          ...(data.illustrationType !== undefined && {
            illustrationType: data.illustrationType,
          }),
          ...(data.concerns !== undefined && { concerns: data.concerns }),
          ...(data.skinTypes !== undefined && { skinTypes: data.skinTypes }),
          ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
          ...(data.isBestseller !== undefined && { isBestseller: data.isBestseller }),
          ...(data.isNew !== undefined && { isNew: data.isNew }),
          ...(data.status !== undefined && { status: data.status }),
          ...(data.isPublished !== undefined && { isPublished: data.isPublished }),
          ...(data.weightOrVolume !== undefined && {
            weightOrVolume: data.weightOrVolume,
          }),
        },
      });

      const nextImages =
        data.imageAssets !== undefined
          ? data.imageAssets
          : data.images !== undefined
            ? data.images.map((url) => ({ url, publicId: null as string | null }))
            : undefined;

      if (nextImages !== undefined) {
        await tx.productImage.deleteMany({ where: { productId } });
        if (nextImages.length > 0) {
          await tx.productImage.createMany({
            data: nextImages.map((img, idx) => ({
              productId,
              url: img.url,
              publicId: img.publicId || null,
              altText: updatedProd.name,
              sortOrder: idx,
            })),
          });
        }
      }

      if (defaultVariantId) {
        if (
          data.sku !== undefined ||
          data.pricePaise !== undefined ||
          data.compareAtPricePaise !== undefined
        ) {
          await tx.productVariant.update({
            where: { id: defaultVariantId },
            data: {
              ...(data.sku !== undefined && { sku: data.sku.toUpperCase() }),
              ...(data.pricePaise !== undefined && { pricePaise: data.pricePaise }),
              ...(data.compareAtPricePaise !== undefined && {
                compareAtPricePaise: data.compareAtPricePaise,
              }),
            },
          });
        }

        if (data.stockCount !== undefined) {
          await tx.inventory.upsert({
            where: { variantId: defaultVariantId },
            update: { quantity: data.stockCount },
            create: {
              variantId: defaultVariantId,
              quantity: data.stockCount,
              reservedQuantity: 0,
              lowStockThreshold: 5,
            },
          });
        }
      }

      return tx.product.findUniqueOrThrow({
        where: { id: productId },
        include: productInclude,
      });
    });
  }

  async softDeleteProduct(productId: string): Promise<void> {
    const now = new Date();
    await prisma.$transaction([
      prisma.product.update({
        where: { id: productId },
        data: {
          deletedAt: now,
          isPublished: false,
          status: ProductStatus.ARCHIVED,
        },
      }),
      prisma.productVariant.updateMany({
        where: { productId, deletedAt: null },
        data: { deletedAt: now },
      }),
    ]);
  }

  async updateProductStock(productId: string, stockCount: number): Promise<ProductWithRelations> {
    await prisma.inventory.updateMany({
      where: {
        variant: {
          productId,
          deletedAt: null,
        },
      },
      data: {
        quantity: stockCount,
      },
    });

    return prisma.product.findUniqueOrThrow({
      where: { id: productId },
      include: productInclude,
    });
  }
}

export const catalogRepository = new CatalogRepository();
