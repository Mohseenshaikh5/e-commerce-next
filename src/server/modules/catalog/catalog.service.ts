import 'server-only';
import { ProductStatus as PrismaProductStatus } from '@prisma/client';
import type {
  Category,
  Product,
  ProductBadge,
  ProductIllustrationType,
  ProductStatus,
  Shade,
} from '@/types/product';
import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from '../../lib/errors/AppError';
import { deleteCloudinaryImages } from '@/lib/cloudinary';
import { catalogRepository, CatalogRepository } from './catalog.repository';
import { CreateProductInput, UpdateProductInput } from './catalog.schema';
import { CategoryWithCount, ProductQueryInput, ProductWithRelations } from './catalog.types';

function mapProductToDto(p: ProductWithRelations): Product {
  const defaultVariant =
    p.variants.find((v) => v.isDefault) || p.variants[0];

  const price = defaultVariant ? Math.round(defaultVariant.pricePaise / 100) : 0;
  const originalPrice = defaultVariant?.compareAtPricePaise
    ? Math.round(defaultVariant.compareAtPricePaise / 100)
    : undefined;
  const discountPercent =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : undefined;

  const shades: Shade[] = [];
  for (const v of p.variants) {
    const opts = v.options as { shade?: { id?: string; name?: string; hex?: string } } | null;
    if (opts?.shade?.name && opts.shade.hex) {
      shades.push({
        id: opts.shade.id || v.id,
        name: opts.shade.name,
        hex: opts.shade.hex,
        inStock: (v.inventory?.quantity ?? 0) > 0,
      });
    }
  }

  const stockCount = defaultVariant?.inventory?.quantity ?? 0;
  const inStock =
    shades.length > 0
      ? p.variants.some((v) => (v.inventory?.quantity ?? 0) > 0)
      : stockCount > 0;

  const imageUrls = p.images.map((img) => img.url);

  return {
    id: p.id,
    slug: p.slug,
    sku: defaultVariant?.sku,
    brand: p.brand || 'Glow & Co.',
    name: p.name,
    category: p.category.name,
    categorySlug: p.category.slug,
    subtitle: p.subtitle || p.shortDescription || '',
    shortDescription: p.shortDescription || p.subtitle || '',
    price,
    originalPrice,
    regularPrice: originalPrice ?? price,
    salePrice: originalPrice && originalPrice > price ? price : undefined,
    discountPercent,
    description: p.description,
    howToUse: p.howToUse || undefined,
    ingredients: p.ingredients || undefined,
    shippingReturns: p.shippingReturns || undefined,
    rating: p.rating,
    reviewCount: p.reviewCount,
    badge: (p.badge as ProductBadge | undefined) || undefined,
    image: imageUrls[0] || undefined,
    images: imageUrls,
    imageAssets: p.images.map((img) => ({
      id: img.id,
      url: img.url,
      publicId: img.publicId ?? null,
    })),
    tintBg: p.tintBg || '#F3E1DC',
    illustrationType: (p.illustrationType as ProductIllustrationType) || 'serum',
    shades: shades.length > 0 ? shades : undefined,
    concerns: p.concerns || [],
    skinTypes: p.skinTypes || [],
    inStock,
    stockCount,
    onOffer: Boolean(originalPrice && originalPrice > price),
    isFeatured: p.isFeatured,
    isBestseller: p.isBestseller,
    isNew: p.isNew,
    status: (p.status as ProductStatus) || 'ACTIVE',
    weightOrVolume: p.weightOrVolume || undefined,
  };
}

function mapCategoryToDto(cat: CategoryWithCount): Category {
  return {
    id: cat.id,
    slug: cat.slug,
    name: cat.name,
    description: cat.description || '',
    tintBg: cat.tintBg || '#F3E1DC',
    illustrationType: (cat.illustrationType as ProductIllustrationType) || 'serum',
    productCount: cat._count.products,
  };
}

export class CatalogService {
  constructor(private readonly repository: CatalogRepository = catalogRepository) {}

  async listProducts(filters: ProductQueryInput = {}): Promise<{
    items: Product[];
    total: number;
    hasMore: boolean;
  }> {
    const dbProducts = await this.repository.findAllProducts(
      Boolean(filters.includeInactive)
    );
    let items = dbProducts.map(mapProductToDto);

    if (filters.status) {
      items = items.filter((p) => p.status === filters.status);
    }

    if (filters.category && filters.category.length > 0) {
      const cats = filters.category.map((c) => c.toLowerCase());
      items = items.filter(
        (p) =>
          cats.includes(p.category.toLowerCase()) ||
          cats.includes(p.categorySlug.toLowerCase())
      );
    }

    if (filters.concerns && filters.concerns.length > 0) {
      const cons = filters.concerns.map((c) => c.toLowerCase());
      items = items.filter((p) =>
        p.concerns.some((c) => cons.includes(c.toLowerCase()))
      );
    }

    if (filters.skinTypes && filters.skinTypes.length > 0) {
      const types = filters.skinTypes.map((t) => t.toLowerCase());
      items = items.filter((p) =>
        p.skinTypes.some((t) => types.includes(t.toLowerCase()))
      );
    }

    if (filters.minPrice !== undefined) {
      items = items.filter((p) => p.price >= filters.minPrice!);
    }

    if (filters.maxPrice !== undefined) {
      items = items.filter((p) => p.price <= filters.maxPrice!);
    }

    if (filters.rating !== undefined) {
      items = items.filter((p) => p.rating >= filters.rating!);
    }

    if (filters.inStockOnly) {
      items = items.filter((p) => p.inStock && p.stockCount > 0);
    }

    if (filters.onOfferOnly) {
      items = items.filter((p) => p.onOffer);
    }

    if (filters.search) {
      const s = filters.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          (p.sku && p.sku.toLowerCase().includes(s)) ||
          (p.brand && p.brand.toLowerCase().includes(s)) ||
          p.category.toLowerCase().includes(s) ||
          p.subtitle.toLowerCase().includes(s) ||
          p.description.toLowerCase().includes(s) ||
          p.concerns.some((c) => c.toLowerCase().includes(s))
      );
    }

    const sort = filters.sort || 'popularity';
    if (sort === 'price-asc') {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      items.sort((a, b) => b.price - a.price);
    } else if (sort === 'rating') {
      items.sort((a, b) => b.rating - a.rating);
    } else if (sort === 'newest') {
      items.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
    } else {
      items.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0) || b.rating - a.rating);
    }

    const total = items.length;
    if (filters.page && filters.limit) {
      const start = (filters.page - 1) * filters.limit;
      const paged = items.slice(start, start + filters.limit);
      return {
        items: paged,
        total,
        hasMore: start + paged.length < total,
      };
    }

    return {
      items,
      total,
      hasMore: false,
    };
  }

  async getBestsellers(limit = 4): Promise<Product[]> {
    const rows = await this.repository.findBestsellers(limit);
    return rows.map(mapProductToDto);
  }

  async getProductBySlug(slugOrId: string, includeInactive = false): Promise<Product> {
    const row = await this.repository.findProductBySlugOrId(slugOrId, includeInactive);
    if (!row) {
      throw new NotFoundError(`Product "${slugOrId}" not found`);
    }
    return mapProductToDto(row);
  }

  async getRelatedProducts(excludeProductId: string, limit = 4): Promise<Product[]> {
    const rows = await this.repository.findRelatedProducts(excludeProductId, limit);
    return rows.map(mapProductToDto);
  }

  async listCategories(): Promise<Category[]> {
    const rows = await this.repository.findAllCategories();
    return rows.map(mapCategoryToDto);
  }

  async getCategoryBySlug(slug: string): Promise<Category | null> {
    const row = await this.repository.findCategoryBySlugOrName(slug);
    return row ? mapCategoryToDto(row) : null;
  }

  private resolvePricingPaise(input: {
    price?: number;
    originalPrice?: number | null;
    regularPrice?: number;
    salePrice?: number | null;
  }): { pricePaise: number; compareAtPricePaise: number | null } {
    if (input.regularPrice !== undefined) {
      const reg = input.regularPrice;
      const sale = input.salePrice ?? undefined;
      if (sale && sale > 0 && sale < reg) {
        return {
          pricePaise: Math.round(sale * 100),
          compareAtPricePaise: Math.round(reg * 100),
        };
      }
      return {
        pricePaise: Math.round(reg * 100),
        compareAtPricePaise: null,
      };
    }

    if (input.price !== undefined) {
      return {
        pricePaise: Math.round(input.price * 100),
        compareAtPricePaise:
          input.originalPrice && input.originalPrice > input.price
            ? Math.round(input.originalPrice * 100)
            : null,
      };
    }

    throw new ValidationError('Regular price or selling price is required');
  }

  async createProduct(input: CreateProductInput): Promise<Product> {
    const slug = (
      input.slug ||
      input.name
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '')
    ).trim();

    const existing = await this.repository.findProductBySlugOrId(slug, true);
    if (existing) {
      throw new ConflictError(`A product with slug "${slug}" already exists`);
    }

    const sku = (input.sku?.trim() || `${slug}-${Date.now()}`).toUpperCase();
    const existingSku = await this.repository.findVariantBySku(sku);
    if (existingSku) {
      throw new ConflictError(`A product with SKU "${sku}" already exists`);
    }

    const catLookup = input.categorySlug || input.category;
    let category = await this.repository.findCategoryBySlugOrName(catLookup);
    if (!category) {
      const catSlug = catLookup
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '');
      const created = await this.repository.createCategory({
        name: input.category,
        slug: catSlug,
      });
      category = { ...created, _count: { products: 0 } };
    }

    const { pricePaise, compareAtPricePaise } = this.resolvePricingPaise(input);
    const images =
      input.imageAssets && input.imageAssets.length > 0
        ? input.imageAssets.map((a) => a.url)
        : input.images && input.images.length > 0
          ? input.images
          : input.image
            ? [input.image]
            : [];
    const imageAssets =
      input.imageAssets && input.imageAssets.length > 0
        ? input.imageAssets.map((a) => ({ url: a.url, publicId: a.publicId ?? null }))
        : images.map((url) => ({ url, publicId: null }));
    const status = (input.status as PrismaProductStatus) || PrismaProductStatus.ACTIVE;

    const created = await this.repository.createProductWithVariant({
      categoryId: category.id,
      name: input.name,
      slug,
      sku,
      brand: input.brand,
      subtitle: input.subtitle || input.shortDescription,
      shortDescription: input.shortDescription || input.subtitle,
      description: input.description,
      howToUse: input.howToUse,
      ingredients: input.ingredients,
      shippingReturns: input.shippingReturns,
      badge: input.badge,
      tintBg: input.tintBg,
      illustrationType: input.illustrationType,
      concerns: input.concerns,
      skinTypes: input.skinTypes,
      isFeatured: Boolean(input.isFeatured),
      isBestseller: Boolean(input.isBestseller),
      isNew: Boolean(input.isNew),
      status,
      isPublished: status === PrismaProductStatus.ACTIVE,
      weightOrVolume: input.weightOrVolume,
      pricePaise,
      compareAtPricePaise,
      stockCount: input.stockCount,
      images,
      imageAssets,
    });

    return mapProductToDto(created);
  }

  async updateProduct(slugOrId: string, input: UpdateProductInput): Promise<Product> {
    const existing = await this.repository.findProductBySlugOrId(slugOrId, true);
    if (!existing) {
      throw new NotFoundError(`Product "${slugOrId}" not found`);
    }

    let nextSlug: string | undefined;
    if (input.slug) {
      nextSlug = input.slug
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '');
      if (nextSlug !== existing.slug) {
        const conflict = await this.repository.findProductBySlugOrId(nextSlug, true);
        if (conflict && conflict.id !== existing.id) {
          throw new ConflictError(`A product with slug "${nextSlug}" already exists`);
        }
      }
    }

    if (input.sku) {
      const skuConflict = await this.repository.findVariantBySku(input.sku, existing.id);
      if (skuConflict) {
        throw new ConflictError(`SKU "${input.sku.toUpperCase()}" is already in use`);
      }
    }

    let categoryId: string | undefined;
    if (input.category || input.categorySlug) {
      const catLookup = input.categorySlug || input.category!;
      let category = await this.repository.findCategoryBySlugOrName(catLookup);
      if (!category) {
        const catSlug = catLookup
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^\w-]/g, '');
        const createdCat = await this.repository.createCategory({
          name: input.category || catLookup,
          slug: catSlug,
        });
        category = { ...createdCat, _count: { products: 0 } };
      }
      categoryId = category.id;
    }

    let pricing: { pricePaise?: number; compareAtPricePaise?: number | null } = {};
    if (input.regularPrice !== undefined || input.price !== undefined) {
      pricing = this.resolvePricingPaise(input);
    }

    const defaultVariant =
      existing.variants.find((v) => v.isDefault) || existing.variants[0];
    const nextStatus = input.status
      ? (input.status as PrismaProductStatus)
      : undefined;

    const existingPublicIdByUrl = new Map(
      existing.images.map((img) => [img.url, img.publicId ?? null])
    );

    let nextImageAssets: Array<{ url: string; publicId?: string | null }> | undefined;
    if (input.imageAssets !== undefined) {
      nextImageAssets = input.imageAssets.map((a) => ({
        url: a.url,
        publicId: a.publicId ?? existingPublicIdByUrl.get(a.url) ?? null,
      }));
    } else if (input.images !== undefined) {
      nextImageAssets = input.images.map((url) => ({
        url,
        publicId: existingPublicIdByUrl.get(url) ?? null,
      }));
    } else if (input.image !== undefined) {
      nextImageAssets = input.image
        ? [{ url: input.image, publicId: existingPublicIdByUrl.get(input.image) ?? null }]
        : [];
    }

    const images = nextImageAssets?.map((a) => a.url);

    const updated = await this.repository.updateProductWithVariant(
      existing.id,
      defaultVariant?.id,
      {
        ...(categoryId && { categoryId }),
        ...(input.name !== undefined && { name: input.name }),
        ...(nextSlug !== undefined && { slug: nextSlug }),
        ...(input.sku !== undefined && { sku: input.sku.trim().toUpperCase() }),
        ...(input.brand !== undefined && { brand: input.brand }),
        ...(input.subtitle !== undefined && { subtitle: input.subtitle }),
        ...(input.shortDescription !== undefined && {
          shortDescription: input.shortDescription,
          subtitle: input.subtitle ?? input.shortDescription,
        }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.howToUse !== undefined && { howToUse: input.howToUse }),
        ...(input.ingredients !== undefined && { ingredients: input.ingredients }),
        ...(input.shippingReturns !== undefined && {
          shippingReturns: input.shippingReturns,
        }),
        ...(input.badge !== undefined && { badge: input.badge }),
        ...(input.tintBg !== undefined && { tintBg: input.tintBg }),
        ...(input.illustrationType !== undefined && {
          illustrationType: input.illustrationType,
        }),
        ...(input.concerns !== undefined && { concerns: input.concerns }),
        ...(input.skinTypes !== undefined && { skinTypes: input.skinTypes }),
        ...(input.isFeatured !== undefined && { isFeatured: input.isFeatured }),
        ...(input.isBestseller !== undefined && { isBestseller: input.isBestseller }),
        ...(input.isNew !== undefined && { isNew: input.isNew }),
        ...(nextStatus !== undefined && {
          status: nextStatus,
          isPublished: nextStatus === PrismaProductStatus.ACTIVE,
        }),
        ...(input.weightOrVolume !== undefined && {
          weightOrVolume: input.weightOrVolume,
        }),
        ...pricing,
        ...(input.stockCount !== undefined && { stockCount: input.stockCount }),
        ...(images !== undefined && { images }),
        ...(nextImageAssets !== undefined && { imageAssets: nextImageAssets }),
      }
    );

    if (nextImageAssets !== undefined) {
      const retainedPublicIds = new Set(
        nextImageAssets
          .map((a) => a.publicId)
          .filter((id): id is string => Boolean(id))
      );
      const removedPublicIds = existing.images
        .map((img) => img.publicId)
        .filter((id): id is string => Boolean(id))
        .filter((id) => !retainedPublicIds.has(id));
      await deleteCloudinaryImages(removedPublicIds);
    }

    return mapProductToDto(updated);
  }

  async deleteProduct(slugOrId: string): Promise<{ deleted: boolean; slug: string }> {
    const existing = await this.repository.findProductBySlugOrId(slugOrId, true);
    if (!existing) {
      throw new NotFoundError(`Product "${slugOrId}" not found`);
    }

    await this.repository.softDeleteProduct(existing.id);
    await deleteCloudinaryImages(existing.images.map((img) => img.publicId));
    return { deleted: true, slug: existing.slug };
  }

  async updateProductStock(slugOrId: string, stockCount: number): Promise<Product> {
    const existing = await this.repository.findProductBySlugOrId(slugOrId, true);
    if (!existing) {
      throw new NotFoundError(`Product "${slugOrId}" not found`);
    }

    const updated = await this.repository.updateProductStock(existing.id, stockCount);
    return mapProductToDto(updated);
  }
}

export const catalogService = new CatalogService();
