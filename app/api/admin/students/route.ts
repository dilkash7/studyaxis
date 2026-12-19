import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';
import User from '@/models/User';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { requireAdminToken } from '@/lib/adminGuard';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function GET(req: NextRequest) {
  try {
    const admin = requireAdminToken(req);
    if (!admin || !['admin', 'superadmin', 'counsellor'].includes(admin.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || '';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const query: any = {};
    if (status && status !== 'All') {
      query.accountStatus = status;
    }

    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await Student.countDocuments(query);
    const students = await Student.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return NextResponse.json({
      success: true,
      students,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err: any) {
    console.error('Admin Students GET Error:', err);
    return NextResponse.json({ error: 'Failed to fetch students directory.' }, { status: 500 });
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
    const {
      fullName,
      email,
      phone,
      city,
      courseInterest,
      admissionYear,
      accountStatus,
      initialPassword,
      autoGeneratePassword,
      passwordType, // 'temporary' | 'permanent'
      requirePasswordChange,
    } = body;

    if (!fullName || !email || !phone) {
      return NextResponse.json({ error: 'Full name, email, and mobile number are required.' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = phone.trim();

    // Check existing
    const existing = await User.findOne({
      $or: [{ email: normalizedEmail }, { phone: normalizedPhone }],
    });
    if (existing) {
      return NextResponse.json({ error: 'User with this email or phone already exists.' }, { status: 400 });
    }

    // Determine password and type
    const isTemporary = passwordType === 'temporary' || (passwordType !== 'permanent' && requirePasswordChange !== false);
    let plainPassword = initialPassword;
    if (autoGeneratePassword || !plainPassword) {
      plainPassword = `SA@${crypto.randomInt(100000, 999999)}`;
    }

    const hashedPassword = await bcrypt.hash(plainPassword, 10);
    const sessionToken = crypto.randomUUID();

    // 1. Create User authentication identity
    const user = await User.create({
      name: fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      password: hashedPassword,
      role: 'student',
      isTemporaryPassword: isTemporary,
      mustChangePassword: isTemporary,
      lastPasswordChange: new Date(),
      isActive: accountStatus !== 'Suspended' && accountStatus !== 'Deactivated',
      sessionToken,
    });

    // 2. Create Student profile record
    const student = await Student.create({
      userId: user._id,
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      emailVerified: true, // Admin created
      phoneVerified: true,
      verificationMethod: 'email',
      accountStatus: accountStatus || 'Active',
      isTemporaryPassword: isTemporary,
      passwordMustChange: isTemporary,
      address: { city },
      preferences: {
        preferredCourse: courseInterest,
        admissionYear: admissionYear || new Date().getFullYear().toString(),
      },
    });

    await storeVaultCopy(user._id, plainPassword);

    // 3. Audit log
    await StudentAuditLog.create({
      studentId: student._id,
      userId: user._id,
      eventType: 'ACCOUNT_CREATED',
      initiatedBy: 'admin',
      adminId: admin.id,
      adminName: admin.email,
      metadata: {
        createdByAdmin: true,
        passwordType: isTemporary ? 'temporary' : 'permanent',
        tempPasswordAssigned: isTemporary,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Student account created successfully.',
      student,
      password: plainPassword,
      temporaryPassword: plainPassword,
      isTemporary,
    });
  } catch (err: any) {
    console.error('Admin Create Student Error:', err);
    return NextResponse.json({ error: err.message || 'Failed to create student account.' }, { status: 500 });
  }
}
