import 'server-only';
import { healthRepository, HealthRepository } from './health.repository';
import { HealthCheckResult } from './health.types';
import { serverEnv } from '../../config/env';
import { logger } from '../../lib/logger/logger';

export class HealthService {
  private repository: HealthRepository;

  constructor(repository: HealthRepository = healthRepository) {
    this.repository = repository;
  }

  async checkHealth(): Promise<HealthCheckResult> {
    let dbStatus: 'up' | 'down' = 'down';
    let dbLatencyMs = 0;
    let dbError: string | undefined;

    try {
      dbLatencyMs = await this.repository.pingDatabase();
      dbStatus = 'up';
    } catch (err: unknown) {
      dbStatus = 'down';
      dbError = err instanceof Error ? err.message : 'Database connection failed';
      logger.error('[HealthService] Database health check failed', err);
    }

    const overallStatus = dbStatus === 'up' ? 'healthy' : 'degraded';

    return {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: serverEnv.NODE_ENV,
      version: '1.0.0',
      services: {
        database: {
          status: dbStatus,
          responseTimeMs: dbLatencyMs,
          ...(dbError ? { error: dbError } : {}),
        },
      },
    };
  }
}

export const healthService = new HealthService();
