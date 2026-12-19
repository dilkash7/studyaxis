import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import { getDashboardMetrics, resolveDateRange } from '@/lib/dashboardMetrics';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'dashboard', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const range = resolveDateRange(params.get('from'), params.get('to'));
    const metrics = await getDashboardMetrics(range);

    return NextResponse.json({ success: true, ...metrics });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('Dashboard metrics error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
