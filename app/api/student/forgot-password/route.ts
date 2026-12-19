import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { signToken, verifyToken } from '@/lib/auth';
import { sendOTP, verifyOTP } from '@/lib/otp';
import { rateLimiter } from '@/lib/rateLimit';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function POST(req: NextRequest) {
  try {
    const rateLimitResponse = rateLimiter(req, 30);
    if (rateLimitResponse) return rateLimitResponse;

    await connectDB();
    const body = await req.json();
    const { action } = body;

    // 1. SEND OTP FOR PASSWORD RESET
    if (action === 'send_otp') {
      const { method, identifier } = body;
      if (!identifier) {
        return NextResponse.json({ error: 'Please enter your registered email or phone.' }, { status: 400 });
      }

      const normalized = identifier.trim().toLowerCase();
      const verificationMethod = method === 'phone' ? 'phone' : 'email';

      const user = await User.findOne({
        $or: [
          { email: normalized },
          { phone: normalized },
          { phone: normalized.replace(/\D/g, '').slice(-10) },
        ],
      });

      // Do not reveal account existence to attackers
      if (!user) {
        return NextResponse.json({
          success: true,
          message: 'If an account is associated with this contact, a verification code has been dispatched.',
        });
      }

      const target = verificationMethod === 'email' ? user.email : user.phone;
      const result = await sendOTP(verificationMethod, target, 'forgot_password');

      if (!result.success) {
        return NextResponse.json({ error: result.message }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        message: result.message,
        devOtp: result.devOtp,
        destination: target,
      });
    }

    // 2. VERIFY RESET OTP
    if (action === 'verify_otp') {
      const { method, target, code } = body;
      if (!target || !code) {
        return NextResponse.json({ error: 'Target destination and OTP code are required.' }, { status: 400 });
      }

      const verificationMethod = method === 'phone' ? 'phone' : 'email';
      const result = verifyOTP(verificationMethod, target, code);

      if (!result.valid) {
        return NextResponse.json({ error: result.message }, { status: 400 });
      }

      const resetToken = signToken({
        verifiedContact: target.trim().toLowerCase(),
        method: verificationMethod,
        purpose: 'forgot_password',
      }, '15m');

      return NextResponse.json({
        success: true,
        message: 'OTP verified successfully.',
        resetToken,
      });
    }

    // 3. RESET PASSWORD
    if (action === 'reset_password') {
      const { resetToken, newPassword, confirmNewPassword } = body;

      if (!resetToken || !newPassword || !confirmNewPassword) {
        return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
      }

      if (newPassword !== confirmNewPassword) {
        return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
      }

      if (newPassword.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
      }
      if (!/\d/.test(newPassword)) {
        return NextResponse.json({ error: 'Password must include at least one number.' }, { status: 400 });
      }
      if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword)) {
        return NextResponse.json({ error: 'Password must include at least one special character.' }, { status: 400 });
      }

      const payload = verifyToken(resetToken);
      if (!payload || payload.purpose !== 'forgot_password' || !payload.verifiedContact) {
        return NextResponse.json({ error: 'Password reset session has expired. Please try again.' }, { status: 401 });
      }

      const user = await User.findOne({
        $or: [
          { email: payload.verifiedContact },
          { phone: payload.verifiedContact },
        ],
      });

      if (!user) {
        return NextResponse.json({ error: 'Account not found.' }, { status: 404 });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      user.password = hashedPassword;
      user.mustChangePassword = false;
      user.isTemporaryPassword = false;
      user.lastPasswordChange = new Date();
      user.failedLoginAttempts = 0;
      user.lockoutUntil = undefined;
      user.sessionToken = crypto.randomUUID(); // Invalidate all prior sessions
      await user.save();

      const studentDoc = await Student.findOne({ userId: user._id });
      if (studentDoc) {
        studentDoc.passwordMustChange = false;
        studentDoc.isTemporaryPassword = false;
        studentDoc.lastPasswordChange = new Date();
        studentDoc.accountStatus = 'Active';
        await studentDoc.save();

        await storeVaultCopy(user._id, newPassword);

        await StudentAuditLog.create({
          studentId: studentDoc._id,
          userId: user._id,
          eventType: 'PASSWORD_RESET_REQUESTED',
          initiatedBy: 'student',
        });
      }

      return NextResponse.json({
        success: true,
        message: 'Your password has been reset successfully. You can now log in with your new credentials.',
      });
    }

    return NextResponse.json({ error: 'Invalid action.' }, { status: 400 });
  } catch (err: any) {
    console.error('Forgot Password Error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
