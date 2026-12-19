import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import Payment from '@/models/Payment';
import StudentDocument from '@/models/StudentDocument';
import AdminLog from '@/models/AdminLog';
import Application from '@/models/Application';

export const dynamic = 'force-dynamic';

// GET /api/admin/failed-operations — aggregated operational failures needing attention.
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'failedOperations', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const since = new Date(Date.now() - 30 * 864e5);

    const [failedPayments, failedDocs, rejectedApps, recentErrors] = await Promise.all([
      Payment.find({ status: { $in: ['Failed', 'Cancelled'] }, createdAt: { $gte: since } })
        .select('student phone collegeName course amount status method transactionId receiptNumber createdAt')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      StudentDocument.find({ verificationStatus: { $in: ['Rejected', 'Replacement Required'] } })
        .select('documentName documentCategory verificationStatus adminFeedback updatedAt')
        .sort({ updatedAt: -1 })
        .limit(100)
        .lean(),
      Application.find({ status: 'Rejected', updatedAt: { $gte: since } })
        .select('studentName applicationNumber collegeName course status updatedAt')
        .sort({ updatedAt: -1 })
        .limit(100)
        .lean(),
      AdminLog.find({ action: 'delete' }).sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const operations = [
      ...((failedPayments as any[]).map((p) => ({
        id: `pay-${p._id}`,
        category: 'payment',
        severity: 'high',
        title: `Payment ${p.status.toLowerCase()}: ₹${p.amount}`,
        detail: `${p.student} · ${p.collegeName || '—'} ${p.course || ''}`.trim(),
        status: p.status,
        date: p.createdAt,
        href: '/admin/payments',
      }))),
      ...((failedDocs as any[]).map((d) => ({
        id: `doc-${d._id}`,
        category: 'document',
        severity: 'medium',
        title: `Document ${String(d.verificationStatus).toLowerCase()}`,
        detail: `${d.documentName || d.documentCategory || 'Document'}${d.adminFeedback ? ` — ${d.adminFeedback}` : ''}`,
        status: d.verificationStatus,
        date: d.updatedAt,
        href: '/admin/students',
      }))),
      ...((rejectedApps as any[]).map((a) => ({
        id: `app-${a._id}`,
        category: 'application',
        severity: 'medium',
        title: `Application rejected: ${a.applicationNumber}`,
        detail: `${a.studentName} · ${a.collegeName || ''} ${a.course || ''}`.trim(),
        status: a.status,
        date: a.updatedAt,
        href: '/admin/applications',
      }))),
    ];

    operations.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json({
      success: true,
      summary: {
        payments: (failedPayments as any[]).length,
        documents: (failedDocs as any[]).length,
        applications: (rejectedApps as any[]).length,
        total: operations.length,
      },
      operations: operations.slice(0, 100),
      recentDeletions: (recentErrors as any[]).slice(0, 10).map((l) => ({
        id: String(l._id),
        description: l.description,
        adminName: l.adminName,
        createdAt: l.createdAt,
      })),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
