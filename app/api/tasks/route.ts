import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Task from '@/models/Task';
import { requireAdminApi } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

// GET: list tasks. ?view=my|team|today|upcoming|overdue|completed
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'tasks', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const view = params.get('view') || 'my';
    const page = Math.max(1, parseInt(params.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.get('limit') || '25', 10)));
    const search = (params.get('search') || '').trim();

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(startOfToday);
    endOfToday.setDate(endOfToday.getDate() + 1);

    const query: Record<string, unknown> = {};

    if (view === 'completed') {
      query.status = 'completed';
    } else if (view === 'overdue') {
      query.status = { $in: ['open', 'in_progress'] };
      query.dueDate = { $lt: startOfToday };
    } else if (view === 'today') {
      query.status = { $in: ['open', 'in_progress'] };
      query.dueDate = { $gte: startOfToday, $lt: endOfToday };
    } else if (view === 'upcoming') {
      query.status = { $in: ['open', 'in_progress'] };
      query.dueDate = { $gte: endOfToday };
    } else {
      query.status = { $in: ['open', 'in_progress'] };
    }

    if (view === 'my' || guard.admin.role === 'counsellor') {
      query.assignedTo = guard.admin.id;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      Task.find(query)
        .sort({ dueDate: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Task.countDocuments(query),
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

// POST: create a task.
export async function POST(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'tasks', action: 'create' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const body = await req.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

    let dueDate: Date | undefined;
    if (body.dueDate) {
      const parsed = new Date(body.dueDate);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json({ error: 'Invalid due date' }, { status: 400 });
      }
      dueDate = parsed;
    }

    const task = await Task.create({
      title,
      description: body.description || '',
      relatedType: body.relatedType || 'other',
      relatedId: body.relatedId || undefined,
      relatedName: body.relatedName || undefined,
      assignedTo: body.assignedTo || guard.admin.id,
      assignedToName: body.assignedToName || guard.admin.name,
      priority: body.priority || 'medium',
      dueDate,
      reminderAt: body.reminderAt ? new Date(body.reminderAt) : undefined,
      createdBy: guard.admin.id,
      createdByName: guard.admin.name,
    });

    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
