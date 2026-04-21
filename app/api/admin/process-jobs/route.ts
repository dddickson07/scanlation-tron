import { NextRequest, NextResponse } from 'next/server';
import { processQueuedJobs } from '@/lib/job-processor';

/**
 * POST /api/admin/process-jobs
 * Trigger processing of queued jobs
 * In production, this would be called by a scheduled task or background worker
 */
export async function POST(request: NextRequest) {
  try {
    const count = await processQueuedJobs();
    return NextResponse.json(
      {
        message: `Processed ${count} queued job(s)`,
        processedCount: count,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('POST /api/admin/process-jobs error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
