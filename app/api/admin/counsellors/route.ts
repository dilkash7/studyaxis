import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import Admin from '@/models/Admin';
import Lead from '@/models/Lead';
import FollowUp from '@/models/FollowUp';
import CounsellingSession from '@/models/CounsellingSession';
import Task from '@/models/Task';

export const dynamic = 'force-dynamic';

// GET /api/admin/counsellors — counsellor roster with workload metrics.
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'counsellors', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();

    const admins = await Admin.find({ isActive: true, role: { $in: ['counsellor', 'admin'] } })
      .select('name email role lastLogin createdAt')
      .sort({ name: 1 })
      .lean();

    const now = Date.now();
    const ids = (admins as any[]).map((a) => a._id);

    const [leadStats, followUpStats, sessionStats, taskStats] = await Promise.all([
      Lead.aggregate([
        { $match: { assignedTo: { $in: ids } } },
        { $group: { _id: '$assignedTo', total: { $sum: 1 }, active: { $sum: { $cond: [{ $in: ['$status', ['New', 'Contacted', 'Interested', 'Follow-Up', 'Negotiation']] }, 1, 0] } } } },
      ]),
      FollowUp.aggregate([
        { $match: { assignedTo: { $in: ids } } },
        {
          $group: {
            _id: '$assignedTo',
            pending: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
            overdue: { $sum: { $cond: [{ $and: [{ $eq: ['$status', 'pending'] }, { $lt: ['$dueAt', new Date(now)] }] }, 1, 0] } },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          },
        },
      ]),
      CounsellingSession.aggregate([
        { $match: { counsellorId: { $in: ids } } },
        {
          $group: {
            _id: '$counsellorId',
            total: { $sum: 1 },
            upcoming: { $sum: { $cond: [{ $and: [{ $in: ['$status', ['requested', 'scheduled']] }, { $gte: ['$scheduledAt', new Date()] }] }, 1, 0] } },
          },
        },
      ]),
      Task.aggregate([
        { $match: { assignedTo: { $in: ids }, status: { $in: ['open', 'in_progress'] } } },
        { $group: { _id: '$assignedTo', openTasks: { $sum: 1 } } },
      ]),
    ]);

    const lookup = (rows: any[], key: string) => {
      const map = new Map<string, any>();
      for (const r of rows) map.set(String(r._id), r);
      return (id: any) => map.get(String(id))?.[key];
    };
    const leadTotal = lookup(leadStats, 'total');
    const leadActive = lookup(leadStats, 'active');
    const fuPending = lookup(followUpStats, 'pending');
    const fuOverdue = lookup(followUpStats, 'overdue');
    const fuCompleted = lookup(followUpStats, 'completed');
    const sessTotal = lookup(sessionStats, 'total');
    const sessUpcoming = lookup(sessionStats, 'upcoming');
    const openTasks = lookup(taskStats, 'openTasks');

    const counsellors = (admins as any[]).map((a) => ({
      id: String(a._id),
      name: a.name,
      email: a.email,
      role: a.role,
      lastLogin: a.lastLogin || null,
      joinedAt: a.createdAt,
      metrics: {
        leadsAssigned: leadTotal(a._id) || 0,
        activeLeads: leadActive(a._id) || 0,
        followUpsPending: fuPending(a._id) || 0,
        followUpsOverdue: fuOverdue(a._id) || 0,
        followUpsCompleted: fuCompleted(a._id) || 0,
        counsellingSessions: sessTotal(a._id) || 0,
        upcomingSessions: sessUpcoming(a._id) || 0,
        openTasks: openTasks(a._id) || 0,
      },
    }));

    // Also count unassigned leads/follow-ups for context.
    const [unassignedLeads, unassignedFollowUps] = await Promise.all([
      Lead.countDocuments({ $or: [{ assignedTo: { $exists: false } }, { assignedTo: null }] }),
      FollowUp.countDocuments({ status: 'pending', $or: [{ assignedTo: { $exists: false } }, { assignedTo: null }] }),
    ]);

    return NextResponse.json({ success: true, counsellors, unassigned: { leads: unassignedLeads, followUps: unassignedFollowUps } });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
