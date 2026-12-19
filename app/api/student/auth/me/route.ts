import { NextRequest, NextResponse } from 'next/server';
import { requireStudentAuth } from '@/lib/studentAuth';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized or session expired.' }, { status: 401 });
    }

    const { student, user } = auth;

    return NextResponse.json({
      success: true,
      student: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
        emailVerified: student.emailVerified,
        phoneVerified: student.phoneVerified,
        verificationMethod: student.verificationMethod,
        accountStatus: student.accountStatus,
        passwordMustChange: student.passwordMustChange || student.isTemporaryPassword,
        personalProfile: student.personalProfile,
        address: student.address,
        academicProfile: student.academicProfile,
        preferences: student.preferences,
        savedCollegesCount: student.savedColleges?.length || 0,
        savedCoursesCount: student.savedCourses?.length || 0,
        createdAt: student.createdAt,
      },
    });
  } catch (err: any) {
    console.error('Student Profile Fetch Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
