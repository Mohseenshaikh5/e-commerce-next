import 'server-only';
import { PrismaClient } from '@prisma/client';
import { serverEnv } from '../config/env';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: serverEnv.DATABASE_URL,
    log:
      serverEnv.NODE_ENV === 'development'
        ? ['query', 'error', 'warn']
        : ['error'],
  });

// Reuse the singleton across hot reloads in dev and warm serverless invocations on Vercel
globalForPrisma.prisma = prisma;
