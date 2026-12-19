import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';
import User from '@/models/User';
import StudentAuditLog from '@/models/StudentAuditLog';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { requireAdminToken } from '@/lib/adminGuard';
import { storeVaultCopy } from '@/lib/passwordVault';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = requireAdminToken(req);
    if (!admin || !['admin', 'superadmin'].includes(admin.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const student = await Student.findById(id);
    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    const { action, customPassword, passwordType } = await req.json();

    // Reset password: either temporary or permanent, either custom or auto-generated
    if (action === 'generate_temp' || action === 'custom_reset' || action === 'reset_password') {
      const isTemporary = passwordType === 'temporary' || action === 'generate_temp';
      const assignedPassword = customPassword || `SA@${crypto.randomInt(100000, 999999)}`;

      if (assignedPassword.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 });
      }

      const hashedPassword = await bcrypt.hash(assignedPassword, 10);

      // Invalidate existing sessions and update credentials
      await User.findByIdAndUpdate(student.userId, {
        password: hashedPassword,
        isTemporaryPassword: isTemporary,
        mustChangePassword: isTemporary,
        lastPasswordChange: new Date(),
        failedLoginAttempts: 0,
        lockoutUntil: undefined,
        sessionToken: crypto.randomUUID(), // Force logout from all active sessions
      });

      student.isTemporaryPassword = isTemporary;
      student.passwordMustChange = isTemporary;
      student.lastPasswordChange = new Date();
      student.failedLoginAttempts = 0;
      student.lockoutUntil = undefined;
      student.accountStatus = 'Active';
      await student.save();
      await storeVaultCopy(student.userId, assignedPassword);

      await StudentAuditLog.create({
        studentId: student._id,
        userId: student.userId,
        eventType: 'PASSWORD_RESET_BY_ADMIN',
        initiatedBy: 'admin',
        adminId: admin.id,
        adminName: admin.email,
        metadata: {
          temporaryPassword: isTemporary,
          forcedChangeAtLogin: isTemporary,
        },
      });

      return NextResponse.json({
        success: true,
        message: isTemporary
          ? 'Temporary password generated successfully. Student must change it upon login.'
          : 'Permanent password updated successfully.',
        password: assignedPassword,
        temporaryPassword: assignedPassword,
        isTemporary,
      });
    }

    if (action === 'force_password_change') {
      student.passwordMustChange = true;
      await student.save();

      await User.findByIdAndUpdate(student.userId, {
        mustChangePassword: true,
      });

      await StudentAuditLog.create({
        studentId: student._id,
        userId: student.userId,
        eventType: 'PASSWORD_CHANGE_REQUIRED',
        initiatedBy: 'admin',
        adminId: admin.id,
        adminName: admin.email,
      });

      return NextResponse.json({
        success: true,
        message: 'Student will be forced to change password at next login.',
      });
    }

    if (action === 'unlock') {
      student.accountStatus = 'Active';
      student.failedLoginAttempts = 0;
      student.lockoutUntil = undefined;
      await student.save();

      await User.findByIdAndUpdate(student.userId, {
        isActive: true,
        failedLoginAttempts: 0,
        lockoutUntil: undefined,
      });

      await StudentAuditLog.create({
        studentId: student._id,
        userId: student.userId,
        eventType: 'ACCOUNT_UNLOCKED',
        initiatedBy: 'admin',
        adminId: admin.id,
        adminName: admin.email,
      });

      return NextResponse.json({
        success: true,
        message: 'Account unlocked successfully.',
      });
    }

    return NextResponse.json({ error: 'Invalid password action.' }, { status: 400 });
  } catch (err: any) {
    console.error('Admin Student Password Management Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
