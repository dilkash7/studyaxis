import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Admin from '@/models/Admin';
import bcrypt from 'bcryptjs';
import { requireAdminToken } from '@/lib/adminGuard';

export async function POST(req: NextRequest) {
  try {
    const adminPayload = requireAdminToken(req);
    if (!adminPayload || !['admin', 'superadmin'].includes(adminPayload.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { currentPassword, newPin } = await req.json();

    if (!newPin || !/^[0-9]{4}$/.test(newPin)) {
      return NextResponse.json({ error: 'Security PIN must be exactly 4 numeric digits.' }, { status: 400 });
    }

    // Prevent using trivial or default credentials as the PIN
    if (newPin === '9623' || newPin === '0000' || newPin === '1234') {
      return NextResponse.json({ error: 'Please choose a stronger, non-trivial 4-digit PIN.' }, { status: 400 });
    }

    const admin = await Admin.findById(adminPayload.id);
    if (!admin) {
      return NextResponse.json({ error: 'Admin account not found' }, { status: 404 });
    }

    // Verify current admin password (support default 9623 or saved password)
    const isPasswordValid = await bcrypt.compare(currentPassword, admin.password);
    const isDefaultFallback = currentPassword === '9623' && admin.password === '9623';
    
    if (!isPasswordValid && !isDefaultFallback) {
      return NextResponse.json({ error: 'Current admin password is incorrect.' }, { status: 400 });
    }

    const hashedPin = await bcrypt.hash(newPin, 10);
    admin.securityPin = hashedPin;
    admin.securityPinAttempts = 0;
    admin.securityPinLockedUntil = undefined;
    admin.securityPinLastChanged = new Date();
    await admin.save();

    return NextResponse.json({
      success: true,
      message: '4-digit Admin Security PIN has been configured successfully.',
    });
  } catch (err: unknown) {
    console.error('Security PIN Setup Error:', err);
    return NextResponse.json({ error: 'Server error setting up security PIN' }, { status: 500 });
  }
}
