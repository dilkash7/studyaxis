import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import FollowUp from '@/models/FollowUp';
import { requireAdminApi, auditAdmin, isOwnRecord } from '@/lib/adminGuard';

// PATCH: complete, reschedule or cancel a follow-up.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req, { permission: 'followUps', action: 'edit' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid follow-up id' }, { status: 400 });
    }

    await connectDB();
    const followUp = await FollowUp.findById(id);
    if (!followUp) return NextResponse.json({ error: 'Follow-up not found' }, { status: 404 });

    if (guard.admin.role === 'counsellor' && !isOwnRecord(guard.admin, followUp.assignedTo?.toString())) {
      return NextResponse.json({ error: 'This follow-up is not assigned to you' }, { status: 403 });
    }

    const body = await req.json();
    const status = body.status as string | undefined;

    if (status === 'completed') {
      followUp.status = 'completed';
      followUp.completedAt = new Date();
      followUp.completedBy = guard.admin.name;
      followUp.outcome = body.outcome || followUp.outcome;
    } else if (status === 'cancelled') {
      followUp.status = 'cancelled';
      followUp.outcome = body.outcome || followUp.outcome;
    } else if (body.dueAt) {
      const dueAt = new Date(body.dueAt);
      if (Number.isNaN(dueAt.getTime())) {
        return NextResponse.json({ error: 'Invalid due date' }, { status: 400 });
      }
      followUp.dueAt = dueAt;
      followUp.status = 'pending';
      if (body.notes) followUp.notes = body.notes;
    } else if (body.notes !== undefined) {
      followUp.notes = body.notes;
    }

    await followUp.save();

    await auditAdmin(req, guard.admin, {
      action: 'update',
      module: 'follow-ups',
      description: `Follow-up "${followUp.title}" set to ${followUp.status}`,
      targetId: followUp._id.toString(),
      targetName: followUp.title,
    });

    return NextResponse.json({ success: true, data: followUp });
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
    const guard = await requireAdminApi(req, { permission: 'followUps', action: 'delete' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid follow-up id' }, { status: 400 });
    }

    await connectDB();
    const followUp = await FollowUp.findById(id);
    if (!followUp) return NextResponse.json({ error: 'Follow-up not found' }, { status: 404 });

    if (guard.admin.role === 'counsellor' && !isOwnRecord(guard.admin, followUp.assignedTo?.toString())) {
      return NextResponse.json({ error: 'This follow-up is not assigned to you' }, { status: 403 });
    }

    // Soft-cancel rather than hard delete: follow-ups form part of the contact history.
    followUp.status = 'cancelled';
    await followUp.save();

    await auditAdmin(req, guard.admin, {
      action: 'delete',
      module: 'follow-ups',
      description: `Cancelled follow-up "${followUp.title}"`,
      targetId: followUp._id.toString(),
      targetName: followUp.title,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
