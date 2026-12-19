import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import StudentDocument from '@/models/StudentDocument';
import StudentAuditLog from '@/models/StudentAuditLog';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const documents = await StudentDocument.find({ studentId: auth.student._id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, documents });
  } catch (err: any) {
    console.error('Fetch Documents Error:', err);
    return NextResponse.json({ error: 'Failed to load documents.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student, user } = auth;
    const body = await req.json();
    const { documentCategory, documentName, fileName, fileSize, fileType, storageUrl } = body;

    if (!documentCategory || !storageUrl || !fileName) {
      return NextResponse.json({ error: 'Document category, file, and name are required.' }, { status: 400 });
    }

    await connectDB();

    // Check if replacing an existing document of this category
    const existing = await StudentDocument.findOne({
      studentId: student._id,
      documentCategory,
    });

    let doc;
    if (existing) {
      existing.documentName = documentName || fileName;
      existing.fileName = fileName;
      existing.fileSize = fileSize || 1024;
      existing.fileType = fileType || 'application/pdf';
      existing.storageUrl = storageUrl;
      existing.verificationStatus = 'Pending Review';
      existing.adminFeedback = undefined;
      await existing.save();
      doc = existing;
    } else {
      doc = await StudentDocument.create({
        studentId: student._id,
        userId: user._id,
        documentCategory,
        documentName: documentName || fileName,
        fileName,
        fileSize: fileSize || 1024,
        fileType: fileType || 'application/pdf',
        storageUrl,
        verificationStatus: 'Pending Review',
        isPrivate: true,
      });
    }

    // Record audit event
    await StudentAuditLog.create({
      studentId: student._id,
      userId: user._id,
      eventType: 'DOCUMENT_UPLOADED',
      initiatedBy: 'student',
      metadata: { documentCategory, fileName },
    });

    return NextResponse.json({
      success: true,
      message: 'Document uploaded successfully and queued for review.',
      document: doc,
    });
  } catch (err: any) {
    console.error('Upload Document Error:', err);
    return NextResponse.json({ error: 'Failed to save document metadata.' }, { status: 500 });
  }
}
