import { NextRequest, NextResponse } from 'next/server';
import { requireStudentAuth } from '@/lib/studentAuth';

const ALLOWED_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png']);
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json({ error: 'Upload data is malformed' }, { status: 400 });
    }

    const file = formData.get('file');
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: 'A non-empty file is required' }, { status: 400 });
    }
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File exceeds the 5 MB limit' }, { status: 413 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only PDF, JPEG, and PNG documents are allowed' },
        { status: 415 }
      );
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !uploadPreset) {
      console.error('Missing Cloudinary configuration for student document upload');
      return NextResponse.json({ error: 'Upload service is not configured' }, { status: 500 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const dataURI = `data:${file.type};base64,${buffer.toString('base64')}`;
    const resourceType = file.type === 'application/pdf' ? 'raw' : 'image';
    const uploadData = new FormData();
    uploadData.append('file', dataURI);
    uploadData.append('upload_preset', uploadPreset);
    uploadData.append('folder', `studyaxis/student-documents/${auth.student._id.toString()}`);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
      { method: 'POST', body: uploadData }
    );
    const result = await response.json();
    if (!response.ok || result.error) {
      console.error('Cloudinary student document upload failed:', result.error?.message || response.status);
      return NextResponse.json({ error: 'Upload service rejected the document' }, { status: 502 });
    }

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      public_id: result.public_id,
      resource_type: result.resource_type,
      format: result.format,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
      original_filename: result.original_filename,
      mime_type: file.type,
    });
  } catch (error) {
    console.error('Student document upload error:', error);
    return NextResponse.json({ error: 'Document upload failed' }, { status: 500 });
  }
}
