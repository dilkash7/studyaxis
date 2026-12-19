import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Application from '@/models/Application';
import StudentRecord from '@/models/StudentRecord';
import Payment from '@/models/Payment';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const appNumber = searchParams.get('appNumber');

    // Only ever expose records belonging to the authenticated student.
    const targetPhone = auth.student.phone || auth.user.phone;
    if (!targetPhone) {
      return NextResponse.json({ applications: [], records: [], payments: [] });
    }

    const appFilter: Record<string, unknown> = { phone: targetPhone };
    if (appNumber) appFilter.applicationNumber = appNumber;

    const applications = await Application.find(appFilter).sort({ submittedAt: -1 }).lean();

    if (!applications.length) {
      return NextResponse.json({ applications: [], records: [], payments: [] });
    }

    const [records, payments] = await Promise.all([
      StudentRecord.find({ phone: targetPhone }).lean(),
      Payment.find({ phone: targetPhone }).lean()
    ]);

    return NextResponse.json({
      applications,
      records,
      payments
    });

  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
