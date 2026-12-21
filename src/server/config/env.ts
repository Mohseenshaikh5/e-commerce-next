import 'server-only';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3000'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .refine(
      (val) => val.startsWith('postgresql://') || val.startsWith('postgres://'),
      'DATABASE_URL must be a valid PostgreSQL connection string'
    ),
  DATABASE_URL_UNPOOLED: z
    .string()
    .refine(
      (val) => !val || val.startsWith('postgresql://') || val.startsWith('postgres://'),
      'DATABASE_URL_UNPOOLED must be a valid PostgreSQL connection string'
    )
    .optional(),
  DIRECT_URL: z
    .string()
    .refine(
      (val) => !val || val.startsWith('postgresql://') || val.startsWith('postgres://'),
      'DIRECT_URL must be a valid PostgreSQL connection string'
    )
    .optional(),
  NEON_BRANCH: z.string().trim().optional(),
  NEON_BRANCH_ID: z.string().trim().optional(),
  AUTH_SECRET: z
    .string()
    .min(16, 'AUTH_SECRET must be at least 16 characters long'),
  SEED_OWNER_EMAIL: z.string().email().default('owner@glowandco.com'),
  SEED_OWNER_PASSWORD: z.string().min(8).default('AdminPassword@123'),
  RAZORPAY_KEY_ID: z.string().trim().optional(),
  RAZORPAY_KEY_SECRET: z.string().trim().optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().trim().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().trim().optional(),
  CLOUDINARY_API_KEY: z.string().trim().optional(),
  CLOUDINARY_API_SECRET: z.string().trim().optional(),
  UPSTASH_REDIS_REST_URL: z.string().trim().url().optional().or(z.literal('')),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().optional(),
  COD_MAX_ORDER_RUPEES: z.coerce.number().int().positive().default(10000),
  COD_ALLOWED_PINCODES: z.string().trim().optional(),
});

export type ServerEnv = z.infer<typeof envSchema>;

function parseEnv(): ServerEnv {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const formattedErrors = result.error.errors
      .map((err) => `  - [${err.path.join('.')}] ${err.message}`)
      .join('\n');

    const errorMessage = `❌ [SERVER CONFIG ERROR] Invalid or missing environment variables:\n${formattedErrors}\nPlease configure your .env.local or deployment environment variables (see .env.example).`;

    const isBuildPhase =
      process.env.npm_lifecycle_event === 'build' ||
      process.env.NEXT_PHASE === 'phase-production-build';

    if (isBuildPhase) {
      console.warn(errorMessage);
      return envSchema.parse({
        ...process.env,
        DATABASE_URL:
          process.env.DATABASE_URL ||
          'postgresql://postgres:postgres@localhost:5432/e-commerce?schema=public',
        AUTH_SECRET:
          process.env.AUTH_SECRET ||
          'build-time-placeholder-secret-min-16-chars',
      });
    }

    // At application runtime (next dev / next start), fail fast with a clear error
    throw new Error(errorMessage);
  }

  return result.data;
}

export const serverEnv = parseEnv();
