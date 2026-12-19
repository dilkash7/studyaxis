import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import AnalyticsEvent from '@/models/Analytics';
import AdminLog from '@/models/AdminLog';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    // Cron jobs must always present CRON_SECRET. Only when the secret is not
    // configured at all (local development) is the guard relaxed.
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
      const authHeader = req.headers.get('authorization');
      if (authHeader !== `Bearer ${cronSecret}`) {
        return new NextResponse('Unauthorized', { status: 401 });
      }
    } else if (process.env.NODE_ENV === 'production') {
      return new NextResponse('Cron secret not configured', { status: 500 });
    }

    await connectDB();

    // 1. Analytics Cleanup: Delete heat-map clicks older than 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const deletedClicks = await AnalyticsEvent.deleteMany({
      eventType: 'click',
      createdAt: { $lt: thirtyDaysAgo }
    });

    // Audit logs are retained: they are the security trail and must not be
    // silently deleted by a scheduled job.
    const retainedLogs = await AdminLog.countDocuments();

    return NextResponse.json({
      success: true,
      message: 'Background cleanup successful',
      deletedClicks: deletedClicks.deletedCount,
      retainedLogs,
    });

  } catch (err) {
    console.error('Cron job error:', err);
    return NextResponse.json({ error: 'Cron failed' }, { status: 500 });
  }
}
