import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Notification from '@/models/Notification';
import { requireAdminApi } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

// GET: list notifications for the current admin (superadmins also see unaddressed ones).
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'notifications', action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const params = new URL(req.url).searchParams;
    const unreadOnly = params.get('unread') === 'true';
    const page = Math.max(1, parseInt(params.get('page') || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(params.get('limit') || '25', 10)));

    const isSuper = guard.admin.role === 'superadmin';
    const query: Record<string, unknown> = isSuper
      ? {}
      : { $or: [{ recipientId: guard.admin.id }, { recipientId: { $exists: false } }] };

    if (unreadOnly) query.readAt = null;

    const [items, total, unread] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Notification.countDocuments(query),
      Notification.countDocuments({ ...query, readAt: null }),
    ]);

    return NextResponse.json({
      success: true,
      data: items,
      unreadCount: unread,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) || 1 },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// POST: create a notification (e.g. an announcement to the admin team).
export async function POST(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'notifications', action: 'create' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const body = await req.json();
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title) return NextResponse.json({ error: 'Title is required' }, { status: 400 });

    const created = await Notification.create({
      title,
      message: body.message || '',
      type: body.type || 'system',
      link: body.link || undefined,
      recipientId: body.recipientId || undefined,
    });

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// PATCH: mark every visible notification as read.
export async function PATCH(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { permission: 'notifications', action: 'edit' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const isSuper = guard.admin.role === 'superadmin';
    const scope = isSuper ? {} : { $or: [{ recipientId: guard.admin.id }, { recipientId: { $exists: false } }] };

    const result = await Notification.updateMany(
      { ...scope, readAt: null },
      { $set: { readAt: new Date() } }
    );

    return NextResponse.json({ success: true, modified: result.modifiedCount });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
