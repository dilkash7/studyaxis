import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Lead from '@/models/Lead';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student } = auth;
    await connectDB();

    const enquiries = await Lead.find({
      $or: [{ email: student.email }, { phone: student.phone }],
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, enquiries });
  } catch (err: any) {
    console.error('Fetch Enquiries Error:', err);
    return NextResponse.json({ error: 'Failed to load enquiries.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student } = auth;
    const { college, course, message } = await req.json();

    if (!message && !course && !college) {
      return NextResponse.json({ error: 'Please enter enquiry details.' }, { status: 400 });
    }

    await connectDB();

    // Create enquiry lead
    const lead = await Lead.create({
      name: student.fullName,
      phone: student.phone,
      email: student.email,
      college: college || 'General Admission',
      course: course || 'Not Specified',
      notes: message || 'Student Portal Enquiry',
      status: 'New',
      source: 'Student Portal',
      priority: 'high',
    });

    return NextResponse.json({
      success: true,
      message: 'Your enquiry has been submitted. A counsellor will contact you shortly.',
      enquiry: lead,
    });
  } catch (err: any) {
    console.error('Create Enquiry Error:', err);
    return NextResponse.json({ error: 'Failed to submit enquiry.' }, { status: 500 });
  }
}
