import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import CounsellingSession from '@/models/CounsellingSession';
import { requireAdminApi } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

// GET: list counselling sessions. ?status=requested|scheduled|completed|cancelled|no_show
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'counselling', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const status = params.get('status');
    const page = Math.max(1, parseInt(params.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.get('limit') || '25', 10)));
    const search = (params.get('search') || '').trim();

    const query: Record<string, unknown> = {};
    if (status && status !== 'all') query.status = status;
    if (guard.admin.role === 'counsellor') query.counsellorId = guard.admin.id;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [items, total] = await Promise.all([
      CounsellingSession.find(query)
        .sort({ scheduledAt: 1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      CounsellingSession.countDocuments(query),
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

// POST: schedule a counselling session for a lead or student.
export async function POST(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'counselling', action: 'create' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const body = await req.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    if (!name || !phone) {
      return NextResponse.json({ error: 'Name and phone are required' }, { status: 400 });
    }

    const scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
    if (scheduledAt && Number.isNaN(scheduledAt.getTime())) {
      return NextResponse.json({ error: 'Invalid scheduled date' }, { status: 400 });
    }

    const session = await CounsellingSession.create({
      name,
      phone,
      email: body.email || undefined,
      interest: body.interest || undefined,
      notes: body.notes || undefined,
      leadId: body.leadId || undefined,
      studentId: body.studentId || undefined,
      counsellorId: body.counsellorId || guard.admin.id,
      counsellorName: body.counsellorName || guard.admin.name,
      scheduledAt: scheduledAt || undefined,
      mode: body.mode || 'call',
      status: scheduledAt ? 'scheduled' : 'requested',
      createdBy: guard.admin.id,
      createdByName: guard.admin.name,
    });

    return NextResponse.json({ success: true, data: session }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
