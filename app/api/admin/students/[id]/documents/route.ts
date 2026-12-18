import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import StudentDocument from '@/models/StudentDocument';
import StudentAuditLog from '@/models/StudentAuditLog';
import { requireAdminToken } from '@/lib/adminGuard';

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = requireAdminToken(req);
    if (!admin || !['admin', 'superadmin', 'counsellor'].includes(admin.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id: studentId } = await params;
    const { documentId, verificationStatus, adminFeedback } = await req.json();

    if (!documentId || !verificationStatus) {
      return NextResponse.json({ error: 'Document ID and verification status are required.' }, { status: 400 });
    }

    await connectDB();
    const doc = await StudentDocument.findOne({ _id: documentId, studentId });
    if (!doc) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    doc.verificationStatus = verificationStatus;
    doc.adminFeedback = adminFeedback;
    doc.verifiedBy = admin.id;
    doc.verifiedByName = admin.email;
    doc.verifiedAt = new Date();
    await doc.save();

    await StudentAuditLog.create({
      studentId: doc.studentId,
      userId: doc.userId,
      eventType: verificationStatus === 'Verified' ? 'DOCUMENT_VERIFIED' : 'DOCUMENT_REJECTED',
      initiatedBy: 'admin',
      adminId: admin.id,
      adminName: admin.email,
      metadata: { documentCategory: doc.documentCategory, status: verificationStatus, feedback: adminFeedback },
    });

    return NextResponse.json({
      success: true,
      message: `Document status updated to ${verificationStatus}.`,
      document: doc,
    });
  } catch (err: any) {
    console.error('Verify Document Error:', err);
    return NextResponse.json({ error: 'Failed to update document verification.' }, { status: 500 });
  }
}
