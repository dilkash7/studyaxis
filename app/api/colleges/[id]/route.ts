import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import College from '@/models/College';
import { logAdminAction } from '@/lib/adminLog';
import { cleanObjectId } from '@/lib/objectId';
import mongoose from 'mongoose';
import { requireAdminToken } from '@/lib/adminGuard';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await connectDB();

    // Support both ObjectId and slug-based lookups
    let college;
    if (mongoose.Types.ObjectId.isValid(id)) {
      college = await College.findById(id).lean();
    }
    // If not found by ID, try exact slug
    if (!college) {
      college = await College.findOne({ slug: id }).lean();
    }
    // If not found, try flexible slug match (with or without city suffix or partial match)
    if (!college) {
      const escapedId = escapeRegex(id);
      const strippedRaw = id.replace(/-(mangalore|bangalore|karnataka)$/i, '');
      const strippedId = strippedRaw ? escapeRegex(strippedRaw) : '';
      const orClauses: Array<Record<string, unknown>> = [
        { slug: id.toLowerCase() },
        { slug: { $regex: new RegExp(`^${escapedId}`, 'i') } },
      ];
      if (strippedId) {
        orClauses.push({ slug: { $regex: new RegExp(strippedId, 'i') } });
      }
      college = await College.findOne({ $or: orClauses }).lean();
    }
    if (!college) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(college);
  } catch (err) {
    console.error('College GET error:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = requireAdminToken(req);
    if (!user || user.role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    await connectDB();
    const rawBody = (await req.json()) as Record<string, unknown>;
    const updatePayload: Record<string, unknown> = { ...rawBody };
    delete updatePayload._id;
    delete updatePayload.__v;
    delete updatePayload.createdAt;
    delete updatePayload.updatedAt;
    delete updatePayload.derivedCourses;

    const unsetFields: Record<string, 1> = {};
    if ('locationId' in updatePayload) {
      const cleanedLoc = cleanObjectId(updatePayload.locationId);
      if (cleanedLoc) {
        updatePayload.locationId = cleanedLoc;
      } else {
        delete updatePayload.locationId;
        unsetFields.locationId = 1;
      }
    }
    for (const refField of ['campuses', 'categories', 'media', 'brochures'] as const) {
      if (refField in updatePayload) {
        if (Array.isArray(updatePayload[refField])) {
          updatePayload[refField] = (updatePayload[refField] as unknown[])
            .map((v) => cleanObjectId(v))
            .filter((v): v is mongoose.Types.ObjectId => v !== null);
        } else {
          delete updatePayload[refField];
        }
      }
    }

    const updateDoc: Record<string, unknown> =
      Object.keys(unsetFields).length > 0
        ? { ...updatePayload, $unset: unsetFields }
        : updatePayload;

    const college = await College.findByIdAndUpdate(id, updateDoc, { returnDocument: 'after' });
    if (!college) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    await logAdminAction({
      adminId: user.id,
      adminName: user.name,
      action: 'update',
      module: 'colleges',
      description: `Updated college: ${college.name}`,
      targetId: id,
    });
    return NextResponse.json({ success: true, college });
  } catch (err) {
    console.error('College PUT error:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = requireAdminToken(req);
    if (!user || user.role === 'student') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    await connectDB();
    const college = await College.findByIdAndDelete(id);
    if (!college) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    await logAdminAction({
      adminId: user.id,
      adminName: user.name,
      action: 'delete',
      module: 'colleges',
      description: `Deleted college ID: ${id}`,
      targetId: id,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('College DELETE error:', err instanceof Error ? err.message : 'Unknown error');
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}