import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';
import StudentOTP from '@/models/StudentOTP';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { contact, type, newPassword } = await req.json();

    if (!contact || !type || !newPassword) {
      return NextResponse.json({ error: 'Contact, type, and new password are required.' }, { status: 400 });
    }

    const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!passwordRegex.test(newPassword)) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long and contain at least one number and one special character.' },
        { status: 400 }
      );
    }

    const normalizedContact = contact.trim().toLowerCase();

    // Verify OTP was validated
    const otpRecord = await StudentOTP.findOne({
      contact: normalizedContact,
      type,
      verified: true,
    });

    if (!otpRecord) {
      return NextResponse.json({ error: 'Please verify the OTP code before resetting your password.' }, { status: 400 });
    }

    const query = type === 'email' ? { email: normalizedContact } : { phone: contact.trim() };
    const user = await User.findOne(query);

    if (!user) {
      return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.mustChangePassword = false;
    user.isTemporaryPassword = false;
    user.lastPasswordChange = new Date();
    user.failedLoginAttempts = 0;
    user.lockoutUntil = undefined;
    user.sessionToken = crypto.randomUUID(); // Invalidate older sessions
    await user.save();

    const student = await Student.findOne({ userId: user._id });
    if (student) {
      student.passwordMustChange = false;
      student.isTemporaryPassword = false;
      student.lastPasswordChange = new Date();
      student.accountStatus = 'Active';
      student.failedLoginAttempts = 0;
      student.lockoutUntil = undefined;
      await student.save();

      await storeVaultCopy(user._id, newPassword);

      await StudentAuditLog.create({
        studentId: student._id,
        userId: user._id,
        eventType: 'PASSWORD_CHANGED',
        initiatedBy: 'student',
        metadata: { method: 'forgot_password_otp', contact: normalizedContact },
      });
    }

    // Delete verified OTP record
    await StudentOTP.deleteOne({ _id: otpRecord._id });

    return NextResponse.json({
      success: true,
      message: 'Password updated successfully! You can now log in with your new credentials.',
    });
  } catch (err: any) {
    console.error('Forgot Password Reset Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to update password.' }, { status: 500 });
  }
}
