import 'server-only';

export interface DatabaseHealthStatus {
  status: 'up' | 'down';
  responseTimeMs: number;
  error?: string;
}

export interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  uptimeSeconds: number;
  environment: string;
  version: string;
  services: {
    database: DatabaseHealthStatus;
  };
}
