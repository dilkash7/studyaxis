import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { signStudentToken } from '@/lib/studentAuth';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { loginMethod, identifier, password, rememberMe } = await req.json();

    if (!identifier || !password) {
      return NextResponse.json({ error: 'Please enter your login details and password.' }, { status: 400 });
    }

    const normalizedIdentifier = identifier.trim().toLowerCase();
    
    // Find user by email or phone
    const query = loginMethod === 'phone' 
      ? { phone: identifier.trim() } 
      : { email: normalizedIdentifier };

    const user = await User.findOne(query);

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials or account does not exist.' }, { status: 401 });
    }

    // Check account status
    let student = await Student.findOne({ userId: user._id });
    if (!student) {
      // Auto-bridge existing legacy user
      student = await Student.create({
        userId: user._id,
        fullName: user.name || 'Student',
        email: user.email,
        phone: user.phone,
        emailVerified: user.isEmailVerified || false,
        phoneVerified: user.isPhoneVerified || false,
        savedColleges: user.savedColleges || [],
        accountStatus: user.isActive ? 'Active' : 'Suspended',
      });
    }

    // Check lockouts
    if (student.lockoutUntil && student.lockoutUntil > new Date()) {
      const waitMins = Math.ceil((student.lockoutUntil.getTime() - Date.now()) / (60 * 1000));
      return NextResponse.json(
        { error: `Account is temporarily locked due to multiple failed attempts. Please try again in ${waitMins} minute(s).` },
        { status: 403 }
      );
    }

    if (student.accountStatus === 'Suspended' || student.accountStatus === 'Deactivated' || !user.isActive) {
      return NextResponse.json(
        { error: 'Your account has been deactivated or suspended. Please contact StudyAxis support.' },
        { status: 403 }
      );
    }

    // Verify bcrypt password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      student.failedLoginAttempts = (student.failedLoginAttempts || 0) + 1;
      
      // Lock account after 5 failed attempts for 15 minutes
      if (student.failedLoginAttempts >= 5) {
        student.lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
        student.accountStatus = 'Locked';
        await StudentAuditLog.create({
          studentId: student._id,
          userId: user._id,
          eventType: 'ACCOUNT_LOCKED',
          initiatedBy: 'system',
          metadata: { reason: 'Exceeded maximum failed login attempts' },
        });
      }

      await student.save();
      return NextResponse.json({ error: 'Invalid credentials. Please verify your password.' }, { status: 401 });
    }

    // Successful login: reset failed attempts
    student.failedLoginAttempts = 0;
    student.lockoutUntil = undefined;
    student.lastLoginAt = new Date();
    await student.save();

    const sessionToken = crypto.randomUUID();
    user.lastLogin = new Date();
    user.sessionToken = sessionToken;
    await user.save();

    if (!student.vaultUpdatedAt) {
      await storeVaultCopy(user._id, password);
    }

    // Check if password must be changed
    const passwordMustChange = student.passwordMustChange || student.isTemporaryPassword;

    const token = signStudentToken(
      {
        id: user._id.toString(),
        studentId: student._id.toString(),
        role: 'student',
        sessionToken,
      },
      rememberMe ? '30d' : '7d'
    );

    const response = NextResponse.json({
      success: true,
      token,
      passwordMustChange,
      student: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
        avatarUrl: student.personalProfile?.avatarUrl,
        passwordMustChange,
      },
    });

    response.cookies.set('studentToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: rememberMe ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (err: any) {
    console.error('Login Error:', err);
    return NextResponse.json({ error: err.message || 'Authentication error.' }, { status: 500 });
  }
}
