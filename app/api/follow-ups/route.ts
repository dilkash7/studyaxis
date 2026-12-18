import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import FollowUp from '@/models/FollowUp';
import { requireAdminApi } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

function rangeForTab(tab: string): Record<string, Date> | null {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  if (tab === 'today') return { $gte: startOfToday, $lt: endOfToday };
  if (tab === 'overdue') return { $lt: startOfToday };
  if (tab === 'upcoming') return { $gte: endOfToday };
  return null;
}

// GET: list follow-ups. ?tab=today|upcoming|overdue|completed|cancelled|all
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'followUps', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const tab = params.get('tab') || 'today';
    const page = Math.max(1, parseInt(params.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.get('limit') || '25', 10)));
    const search = (params.get('search') || '').trim();

    const query: Record<string, unknown> = {};

    const leadId = params.get('leadId');
    const studentId = params.get('studentId');
    const scopedToRecord = Boolean(leadId || studentId);
    if (leadId) query.leadId = leadId;
    if (studentId) query.studentId = studentId;

    if (tab === 'completed' || tab === 'cancelled') {
      query.status = tab;
    } else if (!scopedToRecord || params.get('tab')) {
      query.status = 'pending';
      const dueRange = rangeForTab(tab);
      if (dueRange) query.dueAt = dueRange;
    }

    // Counsellors only see what is assigned to them.
    if (guard.admin.role === 'counsellor') {
      query.assignedTo = guard.admin.id;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      FollowUp.find(query)
        .sort({ dueAt: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      FollowUp.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: items,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST: create a follow-up linked to a lead or student.
export async function POST(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'followUps', action: 'create' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const body = await req.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    const dueAt = body.dueAt ? new Date(body.dueAt) : null;

    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    if (!dueAt || Number.isNaN(dueAt.getTime())) {
      return NextResponse.json({ error: 'A valid due date is required' }, { status: 400 });
    }
    if (!body.leadId && !body.studentId) {
      return NextResponse.json({ error: 'A follow-up must be linked to a lead or a student' }, { status: 400 });
    }

    const followUp = await FollowUp.create({
      title,
      notes: body.notes || '',
      leadId: body.leadId || undefined,
      studentId: body.studentId || undefined,
      assignedTo: body.assignedTo || guard.admin.id,
      assignedToName: body.assignedToName || guard.admin.name,
      dueAt,
      reminderAt: body.reminderAt ? new Date(body.reminderAt) : undefined,
      priority: body.priority || 'medium',
      createdBy: guard.admin.id,
      createdByName: guard.admin.name,
    });

    return NextResponse.json({ success: true, data: followUp }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
