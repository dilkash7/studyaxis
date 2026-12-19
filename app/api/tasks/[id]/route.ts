import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Task from '@/models/Task';
import { requireAdminApi, auditAdmin, isOwnRecord } from '@/lib/adminGuard';

const STATUSES = ['open', 'in_progress', 'completed', 'cancelled'];

// PATCH: update task status, due date, assignment or priority.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req, { permission: 'tasks', action: 'edit' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid task id' }, { status: 400 });
    }

    await connectDB();
    const task = await Task.findById(id);
    if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });

    if (guard.admin.role === 'counsellor' && !isOwnRecord(guard.admin, task.assignedTo?.toString())) {
      return NextResponse.json({ error: 'This task is not assigned to you' }, { status: 403 });
    }

    const body = await req.json();

    if (body.status) {
      if (!STATUSES.includes(body.status)) {
        return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
      }
      task.status = body.status;
      if (body.status === 'completed') {
        task.completedAt = new Date();
        task.completedBy = guard.admin.name;
      }
    }

    if (body.dueDate !== undefined) {
      if (body.dueDate === null) {
        task.dueDate = undefined;
      } else {
        const parsed = new Date(body.dueDate);
        if (Number.isNaN(parsed.getTime())) {
          return NextResponse.json({ error: 'Invalid due date' }, { status: 400 });
        }
        task.dueDate = parsed;
      }
    }

    if (body.priority) task.priority = body.priority;
    if (body.title) task.title = body.title;
    if (body.description !== undefined) task.description = body.description;

    // Only admins/superadmins may reassign work.
    if (body.assignedTo && (guard.admin.role === 'admin' || guard.admin.role === 'superadmin')) {
      task.assignedTo = body.assignedTo;
      if (body.assignedToName) task.assignedToName = body.assignedToName;
    }

    await task.save();

    await auditAdmin(req, guard.admin, {
      action: 'update',
      module: 'tasks',
      description: `Task "${task.title}" set to ${task.status}`,
      targetId: task._id.toString(),
      targetName: task.title,
    });

    return NextResponse.json({ success: true, data: task });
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
    const guard = await requireAdminApi(req, { permission: 'tasks', action: 'delete' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid task id' }, { status: 400 });
    }

    await connectDB();
    const task = await Task.findById(id);
    if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });

    if (guard.admin.role === 'counsellor' && !isOwnRecord(guard.admin, task.assignedTo?.toString())) {
      return NextResponse.json({ error: 'This task is not assigned to you' }, { status: 403 });
    }

    task.status = 'cancelled';
    await task.save();

    await auditAdmin(req, guard.admin, {
      action: 'delete',
      module: 'tasks',
      description: `Cancelled task "${task.title}"`,
      targetId: task._id.toString(),
      targetName: task.title,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
