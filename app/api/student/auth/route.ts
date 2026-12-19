import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { signToken, verifyToken, requireAuth } from '@/lib/auth';
import { signStudentToken } from '@/lib/studentAuth';
import { rateLimiter } from '@/lib/rateLimit';
import { sendOTP, verifyOTP } from '@/lib/otp';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function POST(req: NextRequest) {
  try {
    const rateLimitResponse = rateLimiter(req, 60);
    if (rateLimitResponse) return rateLimitResponse;

    await connectDB();
    const body = await req.json();
    const { action } = body;

    // 1. SEND OTP FOR REGISTRATION
    if (action === 'send_otp') {
      const { name, email, phone, verificationMethod } = body;
      if (!name || !email || !phone) {
        return NextResponse.json({ error: 'Name, email and phone number are required.' }, { status: 400 });
      }

      const method = verificationMethod === 'phone' ? 'phone' : 'email';
      const normalizedEmail = email.trim().toLowerCase();
      const normalizedPhone = phone.trim();

      // Check if account already exists
      const existing = await User.findOne({
        $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
      });
      if (existing) {
        return NextResponse.json({ error: 'An account with this email or phone number is already registered.' }, { status: 400 });
      }

      const target = method === 'email' ? normalizedEmail : normalizedPhone;
      const result = await sendOTP(method, target, 'registration');

      if (!result.success) {
        return NextResponse.json({ error: result.message }, { status: 400 });
      }

      return NextResponse.json({
        success: true,
        message: result.message,
        devOtp: result.devOtp,
      });
    }

    // 2. VERIFY OTP
    if (action === 'verify_otp') {
      const { verificationMethod, target, code } = body;
      if (!target || !code) {
        return NextResponse.json({ error: 'Target destination and verification code are required.' }, { status: 400 });
      }

      const method = verificationMethod === 'phone' ? 'phone' : 'email';
      const result = verifyOTP(method, target, code);

      if (!result.valid) {
        return NextResponse.json({ error: result.message }, { status: 400 });
      }

      // Issue signed verification token valid for 20 minutes to proceed to password setup
      const verificationToken = signToken({
        verifiedContact: target.trim().toLowerCase(),
        method,
        purpose: 'registration',
      }, '20m');

      return NextResponse.json({
        success: true,
        message: 'OTP verified successfully.',
        verificationToken,
      });
    }

    // 3. SET PASSWORD & FINALIZE ACCOUNT CREATION
    if (action === 'set_password' || action === 'register') {
      const { name, email, phone, verificationMethod, password, confirmPassword, verificationToken } = body;

      if (!password || !confirmPassword) {
        return NextResponse.json({ error: 'Password and confirm password are required.' }, { status: 400 });
      }

      if (password !== confirmPassword) {
        return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
      }

      // Password complexity: min 8 chars, 1 number, 1 special character
      if (password.length < 8) {
        return NextResponse.json({ error: 'Password must be at least 8 characters long.' }, { status: 400 });
      }
      if (!/\d/.test(password)) {
        return NextResponse.json({ error: 'Password must include at least one number (0-9).' }, { status: 400 });
      }
      if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
        return NextResponse.json({ error: 'Password must include at least one special character.' }, { status: 400 });
      }

      const normalizedEmail = email?.trim().toLowerCase();
      const normalizedPhone = phone?.trim();

      // Check existing again
      const existing = await User.findOne({
        $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
      });
      if (existing) {
        return NextResponse.json({ error: 'An account with this email or phone is already registered.' }, { status: 400 });
      }

      // Hash password with bcrypt for login verification
      const hashedPassword = await bcrypt.hash(password, 10);
      const sessionToken = crypto.randomUUID();

      const method = verificationMethod === 'phone' ? 'phone' : 'email';

      // Create User
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        phone: normalizedPhone,
        password: hashedPassword,
        role: 'student',
        isEmailVerified: method === 'email',
        isPhoneVerified: method === 'phone',
        verificationMethod: method,
        mustChangePassword: false,
        isTemporaryPassword: false,
        lastPasswordChange: new Date(),
        sessionToken,
        lastLogin: new Date(),
      });

      // Create linked Student profile
      const student = await Student.create({
        userId: user._id,
        fullName: name.trim(),
        email: normalizedEmail,
        phone: normalizedPhone,
        emailVerified: method === 'email',
        phoneVerified: method === 'phone',
        verificationMethod: method,
        verificationDate: new Date(),
        accountStatus: 'Active',
        isTemporaryPassword: false,
        passwordMustChange: false,
        lastPasswordChange: new Date(),
      });

      await storeVaultCopy(user._id, password);

      // Audit Log
      await StudentAuditLog.create({
        studentId: student._id,
        userId: user._id,
        eventType: 'ACCOUNT_CREATED',
        initiatedBy: 'student',
        metadata: { verificationMethod: method },
      });

      const token = signStudentToken({ 
        id: user._id.toString(), 
        studentId: student._id.toString(), 
        role: 'student', 
        sessionToken 
      });

      const res = NextResponse.json({
        success: true,
        token,
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
      });

      res.cookies.set('studentToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });

      return res;
    }

    // 4. STUDENT LOGIN (Email or Phone)
    if (action === 'login') {
      const { email, phone, password, loginMethod } = body;
      const target = (email || phone || '').trim().toLowerCase();

      if (!target || !password) {
        return NextResponse.json({ error: 'Please enter your registered contact and password.' }, { status: 400 });
      }

      // Find user by email or phone
      const user = await User.findOne({
        $or: [
          { email: target },
          { phone: target },
          { phone: target.replace(/\D/g, '').slice(-10) },
        ],
      });

      if (!user) {
        return NextResponse.json({ error: 'Invalid credentials. Please check and try again.' }, { status: 401 });
      }

      // Check account lockout
      if (user.lockoutUntil && user.lockoutUntil > new Date()) {
        const remainingMinutes = Math.ceil((user.lockoutUntil.getTime() - Date.now()) / (60 * 1000));
        return NextResponse.json({
          error: `Account is temporarily locked due to multiple failed login attempts. Try again in ${remainingMinutes} minute(s).`,
          locked: true,
        }, { status: 429 });
      }

      if (!user.isActive) {
        return NextResponse.json({ error: 'Your student account is currently suspended or inactive. Please contact administration.' }, { status: 403 });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        user.failedLoginAttempts = (user.failedLoginAttempts || 0) + 1;
        if (user.failedLoginAttempts >= 5) {
          user.lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
        }
        await user.save();

        const remaining = Math.max(0, 5 - user.failedLoginAttempts);
        return NextResponse.json({
          error: remaining > 0
            ? `Invalid credentials. ${remaining} attempt(s) remaining.`
            : 'Too many failed login attempts. Account locked for 15 minutes.',
        }, { status: 401 });
      }

      // Login successful: reset failed attempts
      const sessionToken = crypto.randomUUID();
      user.failedLoginAttempts = 0;
      user.lockoutUntil = undefined;
      user.lastLogin = new Date();
      user.sessionToken = sessionToken;
      await user.save();

      // Update student lastLogin
      const studentDoc = await Student.findOneAndUpdate({ userId: user._id }, { lastLoginAt: new Date() });
      if (studentDoc && !studentDoc.vaultUpdatedAt) {
        await storeVaultCopy(user._id, password);
      }

      const token = signStudentToken({ 
        id: user._id.toString(), 
        studentId: studentDoc?._id?.toString(), 
        role: 'student', 
        sessionToken 
      });

      const res = NextResponse.json({
        success: true,
        token,
        mustChangePassword: !!user.mustChangePassword,
        user: { id: user._id, name: user.name, email: user.email, phone: user.phone },
      });

      res.cookies.set('studentToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
        path: '/',
      });

      return res;
    }

    // 5. CHANGE PASSWORD (AUTHENTICATED STUDENT)
    if (action === 'change_password') {
      const userPayload = await requireAuth(req);
      if (!userPayload || userPayload.role !== 'student') {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      const { currentPassword, newPassword, confirmNewPassword } = body;

      if (!currentPassword || !newPassword || !confirmNewPassword) {
        return NextResponse.json({ error: 'All password fields are required.' }, { status: 400 });
      }

      if (newPassword !== confirmNewPassword) {
        return NextResponse.json({ error: 'New passwords do not match.' }, { status: 400 });
      }

      if (newPassword.length < 8) {
        return NextResponse.json({ error: 'New password must be at least 8 characters long.' }, { status: 400 });
      }

      const user = await User.findById(userPayload.id);
      if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      // Check current password (or allow if temporary password forced)
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch && !user.mustChangePassword) {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
      }

      // Hash new password
      const hashedPassword = await bcrypt.hash(newPassword, 10);

      user.password = hashedPassword;
      user.mustChangePassword = false;
      user.isTemporaryPassword = false;
      user.lastPasswordChange = new Date();
      user.sessionToken = crypto.randomUUID();
      await user.save();

      await Student.findOneAndUpdate(
        { userId: user._id },
        {
          passwordMustChange: false,
          isTemporaryPassword: false,
          lastPasswordChange: new Date(),
        }
      );

      await storeVaultCopy(user._id, newPassword);

      const studentDoc = await Student.findOne({ userId: user._id });
      if (studentDoc) {
        await StudentAuditLog.create({
          studentId: studentDoc._id,
          userId: user._id,
          eventType: 'PASSWORD_CHANGED',
          initiatedBy: 'student',
        });
      }

      return NextResponse.json({
        success: true,
        message: 'Password changed successfully.',
      });
    }

    return NextResponse.json({ error: 'Invalid auth action' }, { status: 400 });
  } catch (err: any) {
    console.error('Student Auth Error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
