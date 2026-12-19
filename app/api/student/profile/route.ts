import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';
import User from '@/models/User';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student } = auth;
    return NextResponse.json({ success: true, student });
  } catch (err: any) {
    console.error('Profile GET Error:', err);
    return NextResponse.json({ error: 'Failed to load profile.' }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { student, user } = auth;
    const body = await req.json();

    const { fullName, personalProfile, address, academicProfile, preferences } = body;

    await connectDB();

    if (fullName) {
      student.fullName = fullName.trim();
      user.name = fullName.trim();
      await user.save();
    }

    if (personalProfile) {
      student.personalProfile = {
        ...student.personalProfile?.toObject(),
        ...personalProfile,
      };
    }

    if (address) {
      student.address = {
        ...student.address?.toObject(),
        ...address,
      };
    }

    if (academicProfile) {
      student.academicProfile = {
        ...student.academicProfile?.toObject(),
        ...academicProfile,
      };
    }

    if (preferences) {
      student.preferences = {
        ...student.preferences?.toObject(),
        ...preferences,
      };
    }

    await student.save();

    return NextResponse.json({
      success: true,
      message: 'Profile updated successfully!',
      student,
    });
  } catch (err: any) {
    console.error('Profile PUT Error:', err);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}
