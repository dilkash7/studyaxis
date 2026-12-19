import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import Payment from '@/models/Payment';
import { resolveDateRange, buildTrend, type DateRange } from '@/lib/dashboardMetrics';

export const dynamic = 'force-dynamic';

// GET /api/admin/finance?from=&to= — finance dashboard: collections, receivables, breakdowns.
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'payments', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const range: DateRange = resolveDateRange(params.get('from'), params.get('to'));

    const payments = await Payment.find({
      createdAt: { $gte: range.from, $lte: range.to },
    }).lean();

    const byStatus: Record<string, { count: number; amount: number }> = {};
    const byType: Record<string, { count: number; amount: number }> = {};
    const byMethod: Record<string, { count: number; amount: number }> = {};
    const byCollege: Record<string, { count: number; amount: number }> = {};

    let collected = 0;
    let pending = 0;
    let refunded = 0;

    for (const p of payments as any[]) {
      const status = p.status || 'Pending';
      const amount = Number(p.amount) || 0;
      const bump = (bucket: Record<string, { count: number; amount: number }>, key: string, countOnly = false) => {
        const k = key || 'Unknown';
        bucket[k] = bucket[k] || { count: 0, amount: 0 };
        bucket[k].count += 1;
        if (!countOnly) bucket[k].amount += amount;
      };

      byStatus[status] = byStatus[status] || { count: 0, amount: 0 };
      byStatus[status].count += 1;
      if (status === 'Completed') byStatus[status].amount += amount;

      if (status === 'Completed') collected += amount;
      if (status === 'Pending') pending += amount;
      if (status === 'Refunded') refunded += amount;

      bump(byType, p.type);
      bump(byMethod, p.method);
      bump(byCollege, p.collegeName || p.college || '');
    }

    const allTime = await Payment.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 }, amount: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, '$amount', 0] } } } },
    ]);

    const recent = (payments as any[])
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 10)
      .map((p) => ({
        id: String(p._id),
        student: p.student,
        collegeName: p.collegeName,
        course: p.course,
        amount: p.amount,
        status: p.status,
        method: p.method,
        receiptNumber: p.receiptNumber,
        transactionId: p.transactionId,
        createdAt: p.createdAt,
      }));

    return NextResponse.json({
      success: true,
      range: { from: range.from, to: range.to },
      summary: {
        collected,
        pending,
        refunded,
        totalTransactions: payments.length,
        failedCount: (payments as any[]).filter((p) => p.status === 'Failed').length,
      },
      collectionsTrend: buildTrend(
        (payments as any[]).filter((p) => p.status === 'Completed'),
        range,
        (row: any) => Number(row.amount) || 0
      ),
      byStatus,
      byType,
      byMethod,
      byCollege,
      allTime,
      recent,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
