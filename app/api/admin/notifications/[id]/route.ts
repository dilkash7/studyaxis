import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Notification from '@/models/Notification';
import { requireAdminApi } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

// PATCH: mark a single notification as read.
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const guard = await requireAdminApi(req, { permission: 'notifications', action: 'edit' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 });
    }

    await connectDB();
    const notification = await Notification.findById(id);
    if (!notification) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Only the recipient (or a superadmin / unaddressed notification) may mark it read.
    const isRecipient = !notification.recipientId || String(notification.recipientId) === guard.admin.id;
    if (!isRecipient && guard.admin.role !== 'superadmin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!notification.readAt) {
      notification.readAt = new Date();
      await notification.save();
    }

    return NextResponse.json({ success: true, data: notification });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
