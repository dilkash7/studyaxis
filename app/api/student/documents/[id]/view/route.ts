import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import StudentDocument from '@/models/StudentDocument';
import { requireStudentAuth } from '@/lib/studentAuth';
import { requireAuth as requireAdminAuth } from '@/lib/auth';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: 'Invalid document ID.' }, { status: 400 });
    }

    await connectDB();
    const document = await StudentDocument.findById(id);
    if (!document) {
      return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
    }

    // Verify Access Permissions:
    // 1. Is it the authenticated student who owns this document?
    const studentAuth = await requireStudentAuth(req);
    const isOwner = studentAuth && studentAuth.student._id.toString() === document.studentId.toString();

    // 2. Or is it an authenticated admin / counsellor?
    const adminAuth = await requireAdminAuth(req);
    const isAdmin = adminAuth && (adminAuth.role === 'admin' || adminAuth.role === 'superadmin' || adminAuth.role === 'counsellor');

    if (!isOwner && !isAdmin) {
      return NextResponse.json(
        { error: 'Forbidden: You do not have permission to view or download this document.' },
        { status: 403 }
      );
    }

    // If storageUrl is an external Cloudinary or remote URL, fetch and stream the buffer securely
    if (document.storageUrl.startsWith('http://') || document.storageUrl.startsWith('https://')) {
      const response = await fetch(document.storageUrl);
      if (!response.ok) {
        return NextResponse.json({ error: 'Unable to stream private document file.' }, { status: 502 });
      }

      const buffer = await response.arrayBuffer();
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          'Content-Type': document.fileType || 'application/pdf',
          'Content-Disposition': `inline; filename="${document.fileName || 'document.pdf'}"`,
          'Cache-Control': 'private, no-cache, no-store, must-revalidate',
        },
      });
    }

    return NextResponse.json({ error: 'Unsupported storage protocol.' }, { status: 400 });
  } catch (err: any) {
    console.error('Document Stream Error:', err);
    return NextResponse.json({ error: 'Failed to stream document.' }, { status: 500 });
  }
}
