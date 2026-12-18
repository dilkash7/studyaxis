import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';
import User from '@/models/User';
import Lead from '@/models/Lead';
import Application from '@/models/Application';
import StudentDocument from '@/models/StudentDocument';
import StudentAuditLog from '@/models/StudentAuditLog';
import College from '@/models/College';
import Course from '@/models/Course';
import { requireAdminToken } from '@/lib/adminGuard';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = requireAdminToken(req);
    if (!admin || !['admin', 'superadmin', 'counsellor'].includes(admin.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid student ID' }, { status: 400 });
    }

    await connectDB();
    const student = await Student.findById(id).lean();
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const user = await User.findById(student.userId).select('-password').lean();

    // Fetch related records in parallel
    const [savedColleges, savedCourses, enquiries, applications, documents, auditLogs] = await Promise.all([
      College.find({ _id: { $in: student.savedColleges || [] } }).select('name city image slug rating').lean(),
      Course.find({ _id: { $in: student.savedCourses || [] } }).select('name duration collegeName degreeType').lean(),
      Lead.find({ $or: [{ email: student.email }, { phone: student.phone }] }).sort({ createdAt: -1 }).lean(),
      Application.find({ $or: [{ userId: student.userId }, { email: student.email }, { phone: student.phone }] }).populate('college', 'name city').sort({ createdAt: -1 }).lean(),
      StudentDocument.find({ studentId: student._id }).sort({ createdAt: -1 }).lean(),
      StudentAuditLog.find({ studentId: student._id }).sort({ createdAt: -1 }).limit(30).lean(),
    ]);

    return NextResponse.json({
      success: true,
      student,
      user,
      savedColleges,
      savedCourses,
      enquiries,
      applications,
      documents,
      auditLogs,
    });
  } catch (err: any) {
    console.error('Admin Student GET Error:', err);
    return NextResponse.json({ error: 'Failed to fetch student details.' }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = requireAdminToken(req);
    if (!admin || !['admin', 'superadmin'].includes(admin.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const student = await Student.findById(id);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const body = await req.json();
    const { accountStatus, assignedCounsellorId, assignedCounsellorName, internalNotes, fullName } = body;

    const oldStatus = student.accountStatus;

    if (accountStatus) {
      student.accountStatus = accountStatus;
      // Mirror active state to User
      const userActive = !['Suspended', 'Deactivated'].includes(accountStatus);
      await User.findByIdAndUpdate(student.userId, { isActive: userActive });

      if (oldStatus !== accountStatus) {
        await StudentAuditLog.create({
          studentId: student._id,
          userId: student.userId,
          eventType: accountStatus === 'Suspended' ? 'ACCOUNT_SUSPENDED' : accountStatus === 'Active' ? 'ACCOUNT_REACTIVATED' : 'ACCOUNT_ACTIVATED',
          initiatedBy: 'admin',
          adminId: admin.id,
          adminName: admin.email,
          metadata: { previousStatus: oldStatus, newStatus: accountStatus },
        });
      }
    }

    if (assignedCounsellorId !== undefined) {
      student.assignedCounsellorId = assignedCounsellorId;
      student.assignedCounsellorName = assignedCounsellorName;
    }

    if (internalNotes !== undefined) {
      student.internalNotes = internalNotes;
    }

    if (fullName) {
      student.fullName = fullName.trim();
      await User.findByIdAndUpdate(student.userId, { name: fullName.trim() });
    }

    await student.save();

    return NextResponse.json({
      success: true,
      message: 'Student account updated successfully.',
      student,
    });
  } catch (err: any) {
    console.error('Admin Student PUT Error:', err);
    return NextResponse.json({ error: 'Failed to update student.' }, { status: 500 });
  }
}
