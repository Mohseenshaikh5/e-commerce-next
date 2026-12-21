import 'server-only';
import { z } from 'zod';

export const databaseHealthSchema = z.object({
  status: z.enum(['up', 'down']),
  responseTimeMs: z.number().nonnegative(),
  error: z.string().optional(),
});

export const healthCheckResultSchema = z.object({
  status: z.enum(['healthy', 'degraded', 'unhealthy']),
  timestamp: z.string(),
  uptimeSeconds: z.number().nonnegative(),
  environment: z.string(),
  version: z.string(),
  services: z.object({
    database: databaseHealthSchema,
  }),
});
