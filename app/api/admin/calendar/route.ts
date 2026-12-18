import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { requireAdminApi } from '@/lib/adminGuard';
import FollowUp from '@/models/FollowUp';
import CounsellingSession from '@/models/CounsellingSession';
import Task from '@/models/Task';
import Notice from '@/models/Notice';
import Application from '@/models/Application';

export const dynamic = 'force-dynamic';

export interface CalendarEvent {
  id: string;
  type: 'follow_up' | 'counselling' | 'task' | 'notice' | 'deadline';
  title: string;
  date: string; // ISO
  status: string;
  priority?: string;
  href: string;
  assignee?: string;
}

// GET /api/admin/calendar?from=ISO&to=ISO — aggregated operational events.
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'calendar', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const from = params.get('from') ? new Date(params.get('from')!) : new Date(Date.now() - 15 * 864e5);
    const to = params.get('to') ? new Date(params.get('to')!) : new Date(Date.now() + 45 * 864e5);
    if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
      return NextResponse.json({ error: 'Invalid date range' }, { status: 400 });
    }
    const range = { $gte: from, $lte: to };
    const isCounsellor = guard.admin.role === 'counsellor';

    const [followUps, sessions, tasks, notices, deadlines] = await Promise.all([
      FollowUp.find({ status: 'pending', dueAt: range })
        .select('title dueAt priority leadId studentId assignedTo assignedToName')
        .limit(300)
        .lean(),
      CounsellingSession.find({ scheduledAt: range, status: { $in: ['requested', 'scheduled'] } })
        .select('name scheduledAt status mode counsellorName leadId studentId')
        .limit(300)
        .lean(),
      Task.find({ status: { $in: ['open', 'in_progress'] }, dueDate: range })
        .select('title dueDate priority status relatedType relatedId relatedName assignedTo assignedToName')
        .limit(300)
        .lean(),
      Notice.find({ isActive: true, $or: [{ publishDate: range }, { expiryDate: range }] })
        .select('title publishDate expiryDate priority category')
        .limit(100)
        .lean(),
      Application.find({ status: { $in: ['Documents Pending', 'Under Review'] }, updatedAt: range })
        .select('studentName collegeName course status applicationNumber')
        .limit(100)
        .lean(),
    ]);

    const events: CalendarEvent[] = [];

    for (const f of followUps as any[]) {
      if (isCounsellor && String(f.assignedTo) !== guard.admin.id && f.assignedToName !== guard.admin.name) continue;
      events.push({
        id: `fu-${f._id}`,
        type: 'follow_up',
        title: f.title,
        date: new Date(f.dueAt).toISOString(),
        status: 'pending',
        priority: f.priority,
        href: f.leadId ? `/admin/leads` : f.studentId ? `/admin/students/${f.studentId}` : '/admin/follow-ups',
        assignee: f.assignedToName,
      });
    }

    for (const s of sessions as any[]) {
      if (isCounsellor && s.counsellorName !== guard.admin.name) continue;
      events.push({
        id: `cs-${s._id}`,
        type: 'counselling',
        title: `Counselling: ${s.name}`,
        date: new Date(s.scheduledAt).toISOString(),
        status: s.status,
        href: '/admin/counselling',
        assignee: s.counsellorName,
      });
    }

    for (const t of tasks as any[]) {
      if (isCounsellor && String(t.assignedTo) !== guard.admin.id && t.assignedToName !== guard.admin.name) continue;
      events.push({
        id: `task-${t._id}`,
        type: 'task',
        title: t.title,
        date: new Date(t.dueDate).toISOString(),
        status: t.status,
        priority: t.priority,
        href: '/admin/tasks',
        assignee: t.assignedToName,
      });
    }

    for (const n of notices as any[]) {
      const date = n.expiryDate && new Date(n.expiryDate) <= to ? n.expiryDate : n.publishDate;
      if (!date) continue;
      events.push({
        id: `notice-${n._id}`,
        type: 'notice',
        title: `Notice: ${n.title}`,
        date: new Date(date).toISOString(),
        status: n.priority || 'normal',
        href: '/admin/notices',
      });
    }

    for (const a of deadlines as any[]) {
      events.push({
        id: `app-${a._id}`,
        type: 'deadline',
        title: `Review: ${a.studentName} — ${a.collegeName || a.course || ''}`,
        date: new Date(a.updatedAt).toISOString(),
        status: a.status,
        href: '/admin/applications',
      });
    }

    events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return NextResponse.json({ success: true, events });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
