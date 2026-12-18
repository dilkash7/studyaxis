import { connectDB } from '@/lib/mongodb';
import CollegeMedia from '@/models/CollegeMedia';
import College from '@/models/College';
import Campus from '@/models/Campus';
import { NextRequest, NextResponse } from 'next/server';
import { logAdminAction } from '@/lib/adminLog';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await connectDB();
    
    const media = await CollegeMedia.findById(id)
      .populate('collegeId', 'name')
      .populate('campusId', 'name');
    
    if (!media) {
      return NextResponse.json(
        { success: false, error: 'Media not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json({ success: true, data: media });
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
    const existingMedia = await CollegeMedia.findById(id).select('collegeId').lean();
    if (!existingMedia) {
      return NextResponse.json(
        { success: false, error: 'Media not found' },
        { status: 404 }
      );
    }

    const authorization = await requireAdmin(req, {
      collegeId: existingMedia.collegeId?.toString(),
      permission: 'media',
    });
    if (!authorization.authorized) {
      return NextResponse.json(
        { success: false, error: authorization.error },
        { status: authorization.status }
      );
    }

    if (
      authorization.user.role === 'college-admin' &&
      data.collegeId &&
      data.collegeId.toString() !== existingMedia.collegeId?.toString()
    ) {
      return NextResponse.json(
        { success: false, error: 'Media cannot be reassigned to another college' },
        { status: 403 }
      );
    }

    const targetCollegeId = data.collegeId || existingMedia.collegeId?.toString();
    if (data.campusId) {
      const campus = await Campus.findById(data.campusId).select('collegeId').lean();
      if (!campus) {
        return NextResponse.json(
          { success: false, error: 'Campus not found' },
          { status: 404 }
        );
      }
      if (campus.collegeId?.toString() !== targetCollegeId?.toString()) {
        return NextResponse.json(
          { success: false, error: 'Campus must belong to the selected college' },
          { status: 400 }
        );
      }
    }

    const media = await CollegeMedia.findByIdAndUpdate(id, data, { new: true })
      .populate('collegeId', 'name')
      .populate('campusId', 'name');
    
    if (!media) {
      return NextResponse.json(
        { success: false, error: 'Media not found' },
        { status: 404 }
      );
    }
    
    await logAdminAction({
      adminId: authorization.user.id,
      adminName: authorization.user.name,
      adminEmail: authorization.user.email,
      action: 'update',
      module: 'media',
      description: `Updated media: ${media.title}`,
      targetId: id,
      targetName: media.title,
    });
    return NextResponse.json({ success: true, data: media });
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

    const existingMedia = await CollegeMedia.findById(id).select('collegeId').lean();
    if (!existingMedia) {
      return NextResponse.json(
        { success: false, error: 'Media not found' },
        { status: 404 }
      );
    }

    const authorization = await requireAdmin(req, {
      collegeId: existingMedia.collegeId?.toString(),
      permission: 'media',
    });
    if (!authorization.authorized) {
      return NextResponse.json(
        { success: false, error: authorization.error },
        { status: authorization.status }
      );
    }

    const media = await CollegeMedia.findByIdAndDelete(id);

    if (!media) {
      return NextResponse.json(
        { success: false, error: 'Media not found' },
        { status: 404 }
      );
    }
    
    await College.findByIdAndUpdate(
      media.collegeId,
      { $pull: { media: media._id } },
      { new: true }
    );
    
    await logAdminAction({
      adminId: authorization.user.id,
      adminName: authorization.user.name,
      adminEmail: authorization.user.email,
      action: 'delete',
      module: 'media',
      description: `Deleted media: ${media.title}`,
      targetId: id,
      targetName: media.title,
    });
    return NextResponse.json({ success: true, message: 'Media deleted' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
