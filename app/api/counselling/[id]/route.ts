import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import CounsellingSession from '@/models/CounsellingSession';
import { requireAdminApi, auditAdmin, isOwnRecord } from '@/lib/adminGuard';

const STATUSES = ['requested', 'scheduled', 'completed', 'cancelled', 'no_show'];

// PATCH: update session status / reschedule / add outcome.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req, { permission: 'counselling', action: 'edit' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid session id' }, { status: 400 });
    }

    await connectDB();
    const session = await CounsellingSession.findById(id);
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

    if (guard.admin.role === 'counsellor' && !isOwnRecord(guard.admin, session.counsellorId?.toString())) {
      return NextResponse.json({ error: 'This session is not assigned to you' }, { status: 403 });
    }

    const body = await req.json();

    if (body.status) {
      if (!STATUSES.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      session.status = body.status;
    }

    if (body.scheduledAt) {
      const scheduledAt = new Date(body.scheduledAt);
      if (Number.isNaN(scheduledAt.getTime())) {
        return NextResponse.json({ error: 'Invalid scheduled date' }, { status: 400 });
      }
      session.rescheduledFrom = session.scheduledAt;
      session.scheduledAt = scheduledAt;
      if (session.status === 'requested') session.status = 'scheduled';
    }

    if (body.outcome !== undefined) session.outcome = body.outcome;
    if (body.notes !== undefined) session.notes = body.notes;
    if (body.counsellorName) session.counsellorName = body.counsellorName;
    if (body.counsellorId) session.counsellorId = body.counsellorId;

    await session.save();

    await auditAdmin(req, guard.admin, {
      action: 'update',
      module: 'counselling',
      description: `Counselling session for ${session.name} set to ${session.status}`,
      targetId: session._id.toString(),
      targetName: session.name,
    });

    return NextResponse.json({ success: true, data: session });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req, { permission: 'counselling', action: 'delete' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid session id' }, { status: 400 });
    }

    await connectDB();
    const session = await CounsellingSession.findById(id);
    if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    if (guard.admin.role === 'counsellor' && !isOwnRecord(guard.admin, session.counsellorId?.toString())) {
      return NextResponse.json({ error: 'This session is not assigned to you' }, { status: 403 });
    }

    session.status = 'cancelled';
    await session.save();

    await auditAdmin(req, guard.admin, {
      action: 'delete',
      module: 'counselling',
      description: `Cancelled counselling session for ${session.name}`,
      targetId: session._id.toString(),
      targetName: session.name,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
