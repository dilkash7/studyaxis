import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Application from '@/models/Application';
import { requireAdminApi } from '@/lib/adminGuard';

export async function GET(req: NextRequest) {
  const guard = await requireAdminApi(req, { permission: 'applications', action: 'view' });
  if (!guard.ok) return guard.response;

  await connectDB();
  const { searchParams } = new URL(req.url);
  const filter: Record<string, string> = {};
  const status = searchParams.get('status');
  const collegeId = searchParams.get('collegeId');
  const phone = searchParams.get('phone');
  if (status) filter.status = status;
  if (collegeId) filter.college = collegeId;
  if (phone) filter.phone = phone;
  return NextResponse.json(await Application.find(filter).sort({ submittedAt: -1 }).lean());
}

export async function POST(req: NextRequest) {
  try {
    // Public — students can submit applications
    await connectDB();
    const body = await req.json();
    if (!body.studentName || !body.phone) return NextResponse.json({ error: 'Name and phone required' }, { status: 400 });
    const app = await Application.create(body);
    return NextResponse.json({ success: true, applicationNumber: app.applicationNumber, message: 'Application submitted successfully' }, { status: 201 });
  } catch (err: any) {
    console.error('Application creation error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
