import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Settings from '@/models/Settings';
import { requireAdminToken } from '@/lib/adminGuard';

export async function GET(req: NextRequest) {
  try {
    const admin = requireAdminToken(req);
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const policy = await Settings.findOne({ key: 'studentAccountPolicy' });

    const defaultPolicy = {
      allowStudentPasswordChange: true,
      requirePasswordUpdateOnFirstLogin: true,
      minPasswordLength: 8,
      requireNumber: true,
      requireSpecialChar: true,
      maxFailedAttempts: 5,
      lockoutDurationMinutes: 15,
      emailOtpEnabled: true,
      phoneOtpEnabled: true,
      defaultVerificationMethod: 'email',
    };

    return NextResponse.json({
      success: true,
      policy: policy?.value || defaultPolicy,
    });
  } catch (err: any) {
    console.error('Get Student Policy Error:', err);
    return NextResponse.json({ error: 'Failed to get policy settings.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = requireAdminToken(req);
    if (!admin || !['admin', 'superadmin'].includes(admin.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const body = await req.json();

    const policy = await Settings.findOneAndUpdate(
      { key: 'studentAccountPolicy' },
      {
        key: 'studentAccountPolicy',
        label: 'Student Account & Password Policies',
        value: body,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Student account and password policies saved successfully.',
      policy: policy.value,
    });
  } catch (err: any) {
    console.error('Save Student Policy Error:', err);
    return NextResponse.json({ error: 'Failed to update policy settings.' }, { status: 500 });
  }
}
