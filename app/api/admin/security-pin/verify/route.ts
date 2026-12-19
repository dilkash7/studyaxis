import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Admin from '@/models/Admin';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';
import { requireAdminToken } from '@/lib/adminGuard';

export async function POST(req: NextRequest) {
  try {
    const adminPayload = requireAdminToken(req);
    if (!adminPayload || !['admin', 'superadmin'].includes(adminPayload.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { pin } = await req.json();

    if (!pin || !/^[0-9]{4}$/.test(pin)) {
      return NextResponse.json({ error: '4-digit PIN required.' }, { status: 400 });
    }

    const admin = await Admin.findById(adminPayload.id).select('+securityPin');
    if (!admin) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    if (!admin.securityPin) {
      return NextResponse.json({ 
        success: false, 
        pinConfigured: false, 
        message: 'Security PIN has not been set up yet.' 
      }, { status: 400 });
    }

    // Check temporary lockout
    if (admin.securityPinLockedUntil && admin.securityPinLockedUntil > new Date()) {
      const remainingMinutes = Math.ceil((admin.securityPinLockedUntil.getTime() - Date.now()) / (60 * 1000));
      return NextResponse.json({
        error: `PIN verification is locked due to too many failed attempts. Try again in ${remainingMinutes} minute(s).`,
        locked: true,
        remainingMinutes,
      }, { status: 429 });
    }

    // Verify PIN
    const isMatch = await bcrypt.compare(pin, admin.securityPin);
    if (!isMatch) {
      admin.securityPinAttempts = (admin.securityPinAttempts || 0) + 1;
      let isNowLocked = false;
      const remainingAttempts = Math.max(0, 5 - admin.securityPinAttempts);

      if (admin.securityPinAttempts >= 5) {
        admin.securityPinLockedUntil = new Date(Date.now() + 15 * 60 * 1000); // 15-minute lockout
        isNowLocked = true;
      }
      await admin.save();

      if (isNowLocked) {
        return NextResponse.json({
          error: 'Maximum PIN attempts exceeded. Account is locked for 15 minutes.',
          locked: true,
          remainingMinutes: 15,
        }, { status: 429 });
      }

      return NextResponse.json({
        error: `Incorrect Security PIN. ${remainingAttempts} attempts remaining before temporary lockout.`,
        attemptsRemaining: remainingAttempts,
      }, { status: 400 });
    }

    // Correct PIN: Reset failed attempts
    admin.securityPinAttempts = 0;
    admin.securityPinLockedUntil = undefined;
    await admin.save();

    // Issue short-lived clearance token valid for 5 minutes
    const clearanceToken = signToken({
      adminId: admin._id,
      email: admin.email,
      clearance: 'reveal_password',
      issuedAt: Date.now(),
    }, '5m');

    return NextResponse.json({
      success: true,
      message: 'PIN verified successfully.',
      clearanceToken,
    });
  } catch (err: unknown) {
    console.error('Security PIN Verify Error:', err);
    return NextResponse.json({ error: 'Server error verifying PIN' }, { status: 500 });
  }
}
