import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Student from '@/models/Student';
import StudentOTP from '@/models/StudentOTP';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { signStudentToken } from '@/lib/studentAuth';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const { fullName, email, phone, password, verificationMethod } = await req.json();

    if (!fullName || !email || !phone || !password || !verificationMethod) {
      return NextResponse.json({ error: 'All fields and verification method are required.' }, { status: 400 });
    }

    // Password validation: minimum 8 characters, at least 1 number, at least 1 special character
    const passwordRegex = /^(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]).{8,}$/;
    if (!passwordRegex.test(password)) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters long and contain at least one number and one special character.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    // Verify that the chosen contact method was indeed verified via OTP in the last 15 minutes
    const verifiedContact = verificationMethod === 'email' ? normalizedEmail : normalizedPhone;
    const otpRecord = await StudentOTP.findOne({
      contact: verifiedContact,
      type: verificationMethod,
      verified: true,
    });

    if (!otpRecord) {
      return NextResponse.json(
        { error: `Please verify your ${verificationMethod} via OTP before setting your password.` },
        { status: 400 }
      );
    }

    // Check for existing User
    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { phone: normalizedPhone }]
    });

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email or phone number is already registered.' },
        { status: 400 }
      );
    }

    // Hash password with bcrypt
    const hashedPassword = await bcrypt.hash(password, 10);
    const sessionToken = crypto.randomUUID();

    // 1. Create User account (Authentication identity)
    const user = await User.create({
      name: fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      isEmailVerified: verificationMethod === 'email',
      isPhoneVerified: verificationMethod === 'phone',
      isActive: true,
      lastLogin: new Date(),
      sessionToken,
    });

    // 2. Create Student profile
    const student = await Student.create({
      userId: user._id,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      emailVerified: verificationMethod === 'email',
      phoneVerified: verificationMethod === 'phone',
      verificationMethod,
      verificationDate: new Date(),
      accountStatus: 'Active',
      personalProfile: {
        nationality: 'Indian',
      },
      lastLoginAt: new Date(),
    });

    await storeVaultCopy(user._id, password);

    // Clean up OTP record to prevent reuse
    await StudentOTP.deleteOne({ _id: otpRecord._id });

    // Record Security Audit Log
    await StudentAuditLog.create({
      studentId: student._id,
      userId: user._id,
      eventType: 'ACCOUNT_CREATED',
      initiatedBy: 'student',
      metadata: { verificationMethod, email: normalizedEmail, phone: normalizedPhone },
    });

    // Generate JWT token
    const token = signStudentToken({
      id: user._id.toString(),
      studentId: student._id.toString(),
      role: 'student',
      sessionToken,
    });

    const response = NextResponse.json({
      success: true,
      message: 'Account created successfully!',
      token,
      student: {
        id: student._id,
        fullName: student.fullName,
        email: student.email,
        phone: student.phone,
      },
    });

    // Set secure HTTP-only cookie
    response.cookies.set('studentToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    });

    return response;
  } catch (err: any) {
    console.error('Registration Error:', err);
    return NextResponse.json({ error: err.message || 'Account registration failed.' }, { status: 500 });
  }
}
