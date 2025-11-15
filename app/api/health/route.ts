import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const job = await prisma.scheduledJob.findUnique({
      where: { jobName: 'certificate-checker' },
    });

    const now = new Date();
    const status = {
      status: 'healthy',
      database: 'connected',
      cronJob: {
        configured: !!job,
        lastRun: job?.lastRunAt || null,
        nextRun: job?.nextRunAt || null,
        status: job?.status || 'not_started',
        error: job?.errorMessage || null,
      },
      timestamp: now.toISOString(),
    };

    if (job?.lastRunAt) {
      const hoursSinceLastRun = (now.getTime() - new Date(job.lastRunAt).getTime()) / (1000 * 60 * 60);
      
      if (hoursSinceLastRun > 48) {
        status.status = 'warning';
        status.cronJob.status = 'stale';
      }
    }

    return NextResponse.json(status);
  } catch (error) {
    return NextResponse.json({
      status: 'unhealthy',
      database: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
    }, { status: 500 });
  }
}
