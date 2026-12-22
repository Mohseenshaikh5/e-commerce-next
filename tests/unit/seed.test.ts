import { describe, expect, it, vi, beforeEach } from 'vitest';
import { PrismaClient, UserRole } from '@prisma/client';
import { seedDatabase } from '../../prisma/seed';

function createMockSeedPrisma() {
  const users: Array<{
    id: string;
    email: string;
    role: UserRole;
    passwordHash: string;
    deletedAt: Date | null;
    name: string;
  }> = [];
  const categoryUpdates: unknown[] = [];
  const productUpdates: unknown[] = [];
  const variantUpdates: unknown[] = [];
  const couponUpdates: unknown[] = [];
  const inventoryUpdates: unknown[] = [];
  const settingsUpdates: unknown[] = [];
  const productImageCreates: unknown[] = [];
  let bannerCount = 0;

  const txClient = {
    storeSettings: {
      upsert: vi.fn(async ({ update }) => {
        settingsUpdates.push(update);
        return { id: 'default-store-settings' };
      }),
    },
    user: {
      findFirst: vi.fn(async ({ where }: { where: { role?: UserRole } }) =>
        users.find((u) => u.role === where.role && u.deletedAt === null) || null
      ),
      findUnique: vi.fn(async ({ where }: { where: { email: string } }) =>
        users.find((u) => u.email === where.email) || null
      ),
      update: vi.fn(async ({ where, data }: { where: { id: string }; data: Partial<typeof users[number]> }) => {
        const idx = users.findIndex((u) => u.id === where.id);
        if (idx === -1) throw new Error('Not found');
        users[idx] = { ...users[idx], ...data };
        return users[idx];
      }),
      create: vi.fn(async ({ data }: { data: { email: string; name: string; passwordHash: string; role: UserRole } }) => {
        if (users.some((u) => u.email === data.email)) {
          const err = new Error('Unique violation') as Error & { code?: string };
          err.code = 'P2002';
          throw err;
        }
        const created = {
          id: `usr_${users.length + 1}`,
          email: data.email,
          name: data.name,
          passwordHash: data.passwordHash,
          role: data.role,
          deletedAt: null,
        };
        users.push(created);
        return created;
      }),
      upsert: vi.fn(async ({ where, update, create }: { where: { email: string }; update: Record<string, unknown>; create: { email: string; name: string; passwordHash: string; role: UserRole } }) => {
        const existing = users.find((u) => u.email === where.email);
        if (existing) return existing;
        const created = {
          id: `usr_${users.length + 1}`,
          email: create.email,
          name: create.name,
          passwordHash: create.passwordHash,
          role: create.role,
          deletedAt: null,
        };
        users.push(created);
        void update;
        return created;
      }),
    },
    address: {
      findFirst: vi.fn(async () => ({ id: 'addr_1' })),
      create: vi.fn(async () => ({ id: 'addr_new' })),
    },
    category: {
      upsert: vi.fn(async ({ where, update }: { where: { slug: string }; update: unknown }) => {
        categoryUpdates.push(update);
        return { id: `cat_${where.slug}`, slug: where.slug };
      }),
    },
    product: {
      upsert: vi.fn(async ({ where, update }: { where: { slug: string }; update: unknown }) => {
        productUpdates.push(update);
        return { id: `prod_${where.slug}`, slug: where.slug };
      }),
    },
    productImage: {
      count: vi.fn(async () => 1), // Simulate existing admin-managed gallery
      create: vi.fn(async (args) => {
        productImageCreates.push(args);
        return { id: 'img_1' };
      }),
    },
    productVariant: {
      upsert: vi.fn(async ({ where, update }: { where: { sku: string }; update: unknown }) => {
        variantUpdates.push(update);
        return { id: `var_${where.sku}`, sku: where.sku, title: 'Default' };
      }),
    },
    inventory: {
      upsert: vi.fn(async ({ update }) => {
        inventoryUpdates.push(update);
        return { id: 'inv_1' };
      }),
    },
    coupon: {
      upsert: vi.fn(async ({ update }) => {
        couponUpdates.push(update);
        return { id: 'cpn_1' };
      }),
    },
    review: {
      findFirst: vi.fn(async () => ({ id: 'rev_1' })),
      create: vi.fn(async () => ({ id: 'rev_new' })),
    },
    order: {
      findUnique: vi.fn(async () => ({ id: 'ord_1' })),
      create: vi.fn(async () => ({ id: 'ord_new' })),
    },
    heroBanner: {
      count: vi.fn(async () => bannerCount),
      createMany: vi.fn(async ({ data }: { data: unknown[] }) => {
        bannerCount += data.length;
        return { count: data.length };
      }),
    },
  };

  const client = {
    ...txClient,
    $transaction: vi.fn(async (fn: (tx: typeof txClient) => Promise<unknown>) => fn(txClient)),
  } as unknown as PrismaClient;

  return {
    client,
    users,
    categoryUpdates,
    productUpdates,
    variantUpdates,
    couponUpdates,
    inventoryUpdates,
    settingsUpdates,
    productImageCreates,
  };
}

describe('prisma/seed.ts security and idempotency', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('rejects missing or placeholder OWNER credentials in production', async () => {
    const { client } = createMockSeedPrisma();

    await expect(
      seedDatabase(client, { NODE_ENV: 'production' } as NodeJS.ProcessEnv)
    ).rejects.toThrow(/must be explicitly set/i);

    await expect(
      seedDatabase(client, {
        NODE_ENV: 'production',
        SEED_OWNER_EMAIL: 'owner@store.com',
        SEED_OWNER_PASSWORD: 'AdminPassword@123',
      } as NodeJS.ProcessEnv)
    ).rejects.toThrow(/placeholder password/i);

    await expect(
      seedDatabase(client, {
        NODE_ENV: 'production',
        SEED_OWNER_EMAIL: 'owner@store.com',
        SEED_OWNER_PASSWORD: 'short',
      } as NodeJS.ProcessEnv)
    ).rejects.toThrow(/at least 10 characters/i);
  });

  it('never creates duplicate OWNER accounts, never uses plaintext passwords, and never overwrites catalog edits', async () => {
    const mock = createMockSeedPrisma();

    // First production run with strong OWNER password
    await seedDatabase(mock.client, {
      NODE_ENV: 'production',
      SEED_OWNER_EMAIL: 'Founder@GlowBeauty.com',
      SEED_OWNER_PASSWORD: 'StrongProdPassword#2026',
    } as NodeJS.ProcessEnv);

    expect(mock.users).toHaveLength(1); // Demo customers skipped in production
    expect(mock.users[0].email).toBe('founder@glowbeauty.com');
    expect(mock.users[0].role).toBe(UserRole.OWNER);
    expect(mock.users[0].passwordHash).not.toBe('StrongProdPassword#2026');
    expect(mock.users[0].passwordHash.startsWith('$2')).toBe(true);

    // Second run even with a DIFFERENT SEED_OWNER_EMAIL preserves existing OWNER and creates no duplicate
    const originalHash = mock.users[0].passwordHash;
    await seedDatabase(mock.client, {
      NODE_ENV: 'production',
      SEED_OWNER_EMAIL: 'another-admin@glowbeauty.com',
      SEED_OWNER_PASSWORD: 'AnotherStrongPassword#2026',
    } as NodeJS.ProcessEnv);

    expect(mock.users.filter((u) => u.role === UserRole.OWNER)).toHaveLength(1);
    expect(mock.users[0].email).toBe('founder@glowbeauty.com');
    expect(mock.users[0].passwordHash).toBe(originalHash);

    // All catalog & config upserts use empty update: {} and never add fallback images over existing galleries
    expect(mock.settingsUpdates.every((u) => Object.keys(u as object).length === 0)).toBe(true);
    expect(mock.categoryUpdates.every((u) => Object.keys(u as object).length === 0)).toBe(true);
    expect(mock.productUpdates.every((u) => Object.keys(u as object).length === 0)).toBe(true);
    expect(mock.variantUpdates.every((u) => Object.keys(u as object).length === 0)).toBe(true);
    expect(mock.inventoryUpdates.every((u) => Object.keys(u as object).length === 0)).toBe(true);
    expect(mock.couponUpdates.every((u) => Object.keys(u as object).length === 0)).toBe(true);
    expect(mock.productImageCreates).toHaveLength(0);
  }, 15_000);
});
