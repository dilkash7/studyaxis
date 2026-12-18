import { connectDB } from '@/lib/mongodb';
import Campus from '@/models/Campus';
import College from '@/models/College';
import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/adminAuth';
import { logAdminAction } from '@/lib/adminLog';
import { sanitizeObjectIds } from '@/lib/objectId';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();
    
    const campus = await Campus.findById(id)
      .populate('collegeId', 'name');
    
    if (!campus) {
      return NextResponse.json(
        { success: false, error: 'Campus not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: campus });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();
    const data = await req.json();
    const cleanData = sanitizeObjectIds(data, ['collegeId']);

    const existingCampus = await Campus.findById(id).select('collegeId').lean();
    if (!existingCampus) {
      return NextResponse.json(
        { success: false, error: 'Campus not found' },
        { status: 404 }
      );
    }

    const authorization = await requireAdmin(req, {
      collegeId: existingCampus.collegeId?.toString(),
      permission: 'campuses',
    });
    if (!authorization.authorized) {
      return NextResponse.json(
        { success: false, error: authorization.error },
        { status: authorization.status }
      );
    }
    const user = authorization.user;

    if (
      authorization.user.role === 'college-admin' &&
      cleanData.collegeId &&
      cleanData.collegeId.toString() !== existingCampus.collegeId?.toString()
    ) {
      return NextResponse.json(
        { success: false, error: 'Campus cannot be reassigned to another college' },
        { status: 403 }
      );
    }

    if (cleanData.isPrimary && cleanData.collegeId) {
      await Campus.updateMany(
        { collegeId: cleanData.collegeId, _id: { $ne: id } },
        { $set: { isPrimary: false } }
      );
    }
    const campus = await Campus.findByIdAndUpdate(id, cleanData, { new: true })
      .populate('collegeId', 'name');
    
    if (!campus) {
      return NextResponse.json(
        { success: false, error: 'Campus not found' },
        { status: 404 }
      );
    }
    
    await logAdminAction({ adminId: user.id, adminName: user.name, action: 'update', module: 'campuses', description: `Updated campus: ${campus.name}`, targetId: id, targetName: campus.name });
    return NextResponse.json({ success: true, data: campus });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();

    const existingCampus = await Campus.findById(id).select('collegeId').lean();
    if (!existingCampus) {
      return NextResponse.json(
        { success: false, error: 'Campus not found' },
        { status: 404 }
      );
    }

    const authorization = await requireAdmin(req, {
      collegeId: existingCampus.collegeId?.toString(),
      permission: 'campuses',
    });
    if (!authorization.authorized) {
      return NextResponse.json(
        { success: false, error: authorization.error },
        { status: authorization.status }
      );
    }
    const user = authorization.user;

    const campus = await Campus.findByIdAndDelete(id);

    if (!campus) {
      return NextResponse.json(
        { success: false, error: 'Campus not found' },
        { status: 404 }
      );
    }
    
    // Remove campus from college's campuses array
    await College.findByIdAndUpdate(
      campus.collegeId,
      { $pull: { campuses: campus._id } },
      { new: true }
    );
    
    await logAdminAction({ adminId: user.id, adminName: user.name, action: 'delete', module: 'campuses', description: `Deleted campus: ${campus.name}`, targetId: id, targetName: campus.name });
    return NextResponse.json({ success: true, message: 'Campus deleted' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
