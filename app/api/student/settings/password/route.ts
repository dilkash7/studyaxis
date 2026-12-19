import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';
import Settings from '@/models/Settings';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { requireStudentAuth } from '@/lib/studentAuth';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireStudentAuth(req);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    // 1. Check Global Admin Policy
    const policySetting = await Settings.findOne({ key: 'studentAccountPolicy' });
    const allowStudentChange = policySetting?.value?.allowStudentPasswordChange !== false;

    if (!allowStudentChange) {
      return NextResponse.json(
        { error: 'Password changes are currently managed by StudyAxis Administration. Contact support for assistance.' },
        { status: 403 }
      );
    }

    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Current password and new password are required.' }, { status: 400 });
    }

    const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return NextResponse.json(
        { error: 'New password must be at least 8 characters long and contain at least one number and one special character.' },
        { status: 400 }
      );
    }

    const { user, student } = auth;

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
    }

    // Update password hash and invalidate all other sessions
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.mustChangePassword = false;
    user.isTemporaryPassword = false;
    user.lastPasswordChange = new Date();
    user.sessionToken = crypto.randomUUID(); // Invalidate all other remote sessions
    await user.save();

    student.passwordMustChange = false;
    student.isTemporaryPassword = false;
    student.lastPasswordChange = new Date();
    await student.save();

    await storeVaultCopy(user._id, newPassword);

    // Record Security Audit Log
    await StudentAuditLog.create({
      studentId: student._id,
      userId: user._id,
      eventType: 'PASSWORD_CHANGED',
      initiatedBy: 'student',
      metadata: { method: 'self_settings' },
    });

    return NextResponse.json({
      success: true,
      message: 'Password changed successfully! Other device sessions have been revoked for your security.',
    });
  } catch (err: any) {
    console.error('Change Password Error:', err);
    return NextResponse.json({ error: 'Failed to update password.' }, { status: 500 });
  }
}
