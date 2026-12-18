import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import { logAdminAction } from '@/lib/adminLog';
import { requireAdminToken } from '@/lib/adminGuard';

export async function PUT(req: NextRequest) {
  try {
    const user = requireAdminToken(req);
    if (!user || user.role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();
    const { items } = body; // Array of { id: string, featuredOrder: number, featured?: boolean }

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: 'Items array is required' }, { status: 400 });
    }

    for (const item of items) {
      if (
        !item ||
        typeof item !== 'object' ||
        typeof item.id !== 'string' ||
        item.id.trim().length === 0 ||
        !mongoose.Types.ObjectId.isValid(item.id.trim()) ||
        typeof item.featuredOrder !== 'number' ||
        !Number.isFinite(item.featuredOrder)
      ) {
        return NextResponse.json(
          { error: 'Each item must have a valid ObjectId id and finite featuredOrder' },
          { status: 400 }
        );
      }
    }

    const bulkOps = items.map((item: { id: string; featuredOrder: number; featured?: boolean }) => {
      const updateData: Record<string, unknown> = { featuredOrder: item.featuredOrder };
      if (typeof item.featured === 'boolean') {
        updateData.featured = item.featured;
      }
      return {
        updateOne: {
          filter: { _id: item.id.trim() },
          update: { $set: updateData },
        },
      };
    });

    if (bulkOps.length > 0) {
      await College.bulkWrite(bulkOps);
    }

    await logAdminAction({
      adminId: user.id,
      adminName: user.name,
      adminEmail: user.email,
      action: 'update',
      module: 'colleges',
      description: `Reordered ${bulkOps.length} featured colleges`,
    });

    return NextResponse.json({ success: true, count: bulkOps.length });
  } catch (err: unknown) {
    console.error('Featured order error:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
