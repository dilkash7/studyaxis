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

    const requests = await Lead.find({
      $and: [
        { $or: [{ email: student.email }, { phone: student.phone }] },
        { $or: [{ callbackRequested: true }, { source: { $regex: /Counselling/i } }] },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, requests });
  } catch (err: any) {
    console.error('Fetch Counselling Error:', err);
    return NextResponse.json({ error: 'Failed to load counselling requests.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student } = auth;
    const { preferredCourse, preferredCity, preferredCollege, budget, callbackTime } = await req.json();

    await connectDB();

    const lead = await Lead.create({
      name: student.fullName,
      phone: student.phone,
      email: student.email,
      course: preferredCourse || student.preferences?.preferredCourse || 'UG Degree',
      location: preferredCity || student.preferences?.preferredCity || 'India',
      college: preferredCollege || student.preferences?.preferredCollege || '',
      budget: budget || student.preferences?.budgetRange || '',
      callbackRequested: true,
      callbackTime: callbackTime ? new Date(callbackTime) : new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'New',
      source: 'Student Portal Counselling',
      priority: 'urgent',
    });

    return NextResponse.json({
      success: true,
      message: 'Counselling request submitted successfully! An expert counsellor will get in touch.',
      counselling: lead,
    });
  } catch (err: any) {
    console.error('Create Counselling Error:', err);
    return NextResponse.json({ error: 'Failed to request counselling.' }, { status: 500 });
  }
}
