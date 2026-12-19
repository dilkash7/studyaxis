import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Application from '@/models/Application';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student, user } = auth;
    await connectDB();

    const applications = await Application.find({
      $or: [
        { userId: user._id },
        { email: student.email },
        { phone: student.phone },
      ],
    })
      .populate('college', 'name city state slug image logo')
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, applications });
  } catch (err: any) {
    console.error('Fetch Applications Error:', err);
    return NextResponse.json({ error: 'Failed to load applications.' }, { status: 500 });
  }
}
