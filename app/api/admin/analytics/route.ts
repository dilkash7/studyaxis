import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import { getAdminAnalytics } from '@/lib/adminAnalytics';
import { resolveDateRange } from '@/lib/dashboardMetrics';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'analytics', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const range = resolveDateRange(params.get('from'), params.get('to'));
    const analytics = await getAdminAnalytics(range);

    return NextResponse.json({ success: true, ...analytics });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('Admin analytics error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
