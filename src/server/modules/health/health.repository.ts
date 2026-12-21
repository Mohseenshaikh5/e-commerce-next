import 'server-only';
import { prisma } from '../../db/prisma';

export class HealthRepository {
  /**
   * Ping database with a simple raw query (SELECT 1)
   */
  async pingDatabase(): Promise<number> {
    const start = performance.now();
    await prisma.$queryRaw`SELECT 1`;
    return Math.round(performance.now() - start);
  }
}

export const healthRepository = new HealthRepository();
