import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import AdminLog from '@/models/AdminLog';
import { requireSuperadminApi } from '@/lib/adminGuard';
import mongoose from 'mongoose';

interface AuditLogFilter {
  adminId?: string;
  adminEmail?: { $regex: string; $options: string };
  module?: string;
  action?: string;
  $or?: object[];
  createdAt?: { $gte?: Date; $lte?: Date };
}

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

// GET: Fetch admin activity logs with pagination and filters
export async function GET(req: NextRequest) {
  try {
    const guard = await requireSuperadminApi(req);
    if (!guard.ok) return guard.response;

    await connectDB();
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(200, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)));
    const adminId = searchParams.get('adminId');
    const adminEmail = searchParams.get('adminEmail');
    const moduleName = searchParams.get('module');
    const action = searchParams.get('action');
    const search = (searchParams.get('search') || '').trim();
    const from = parseDate(searchParams.get('from'));
    const to = parseDate(searchParams.get('to'));

    const query: AuditLogFilter = {};
    if (adminId && mongoose.Types.ObjectId.isValid(adminId)) query.adminId = adminId;
    if (adminEmail) query.adminEmail = { $regex: adminEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
    if (moduleName) query.module = moduleName;
    if (action) query.action = action;

    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = from;
      if (to) {
        const end = new Date(to);
        end.setHours(23, 59, 59, 999);
        query.createdAt.$lte = end;
      }
    }

    if (search) {
      const rx = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      query.$or = [
        { description: rx },
        { adminName: rx },
        { adminEmail: rx },
        { targetName: rx },
        { targetId: rx },
      ];
    }

    const [logs, total] = await Promise.all([
      AdminLog.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AdminLog.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      data: logs,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    console.error('AdminLog GET error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

