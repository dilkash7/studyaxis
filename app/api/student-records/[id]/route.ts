import { connectDB } from '@/lib/mongodb';
import StudentRecord from '@/models/StudentRecord';
import { NextRequest, NextResponse } from 'next/server';
import { logAdminAction } from '@/lib/adminLog';
import { requireAdminApi } from '@/lib/adminGuard';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req, { permission: 'studentRecords', action: 'view' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    await connectDB();

    const student = await StudentRecord.findById(id)
      .populate('collegeId', 'name')
      .populate('campusId', 'name')
      .populate('courseId', 'name')
      .populate('admissionCategory', 'name')
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');

    if (!student) {
      return NextResponse.json({ success: false, error: 'Student not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: student });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req, { permission: 'studentRecords', action: 'edit' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    await connectDB();

    const data = await req.json();
    if (!data.campusId) data.campusId = null;
    if (!data.admissionCategory) data.admissionCategory = null;

    const student = await StudentRecord.findByIdAndUpdate(
      id,
      { ...data, updatedBy: guard.admin.id },
      { new: true }
    )
      .populate('collegeId', 'name')
      .populate('campusId', 'name')
      .populate('courseId', 'name')
      .populate('admissionCategory', 'name');

    if (!student) {
      return NextResponse.json({ success: false, error: 'Student not found' }, { status: 404 });
    }

    await logAdminAction({
      adminId: guard.admin.id,
      adminName: guard.admin.name,
      action: 'update',
      module: 'student-records',
      description: `Updated student: ${student.firstName} ${student.lastName}`,
      targetId: id,
    });
    return NextResponse.json({ success: true, data: student });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req, { permission: 'studentRecords', action: 'delete' });
    if (!guard.ok) return guard.response;

    const { id } = await params;
    await connectDB();

    const student = await StudentRecord.findByIdAndDelete(id);

    if (!student) {
      return NextResponse.json({ success: false, error: 'Student not found' }, { status: 404 });
    }

    await logAdminAction({
      adminId: guard.admin.id,
      adminName: guard.admin.name,
      action: 'delete',
      module: 'student-records',
      description: `Deleted student: ${student.firstName} ${student.lastName}`,
      targetId: id,
    });
    return NextResponse.json({ success: true, message: 'Student record deleted' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
