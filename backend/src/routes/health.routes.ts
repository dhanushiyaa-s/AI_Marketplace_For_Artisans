import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req: Request, res: Response) => {
  let dbStatus = 'disconnected';
  let dbError: string | null = null;

  try {
    // Honest check: verify whether PostgreSQL responds to a lightweight query
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch (error) {
    dbStatus = 'disconnected';
    dbError = error instanceof Error ? error.message : 'Database ping failed';
  }

  const isHealthy = dbStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'healthy' : 'degraded',
    service: 'kalakrit-commerce-backend',
    timestamp: new Date().toISOString(),
    database: {
      provider: 'postgresql',
      status: dbStatus,
      error: dbError,
    },
    uptimeSeconds: process.uptime(),
  });
});

export default router;
