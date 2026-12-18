import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { requireAdminToken } from '@/lib/adminGuard';

export async function GET(req: NextRequest) {
  try {
    const adminPayload = requireAdminToken(req);
    if (!adminPayload || !['admin', 'superadmin'].includes(adminPayload.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const admin = await Admin.findById(adminPayload.id).select('+securityPin');
    if (!admin) {
      return NextResponse.json({ error: 'Admin not found' }, { status: 404 });
    }

    const isLocked = !!(admin.securityPinLockedUntil && admin.securityPinLockedUntil > new Date());
    const remainingMinutes = isLocked 
      ? Math.ceil((admin.securityPinLockedUntil.getTime() - Date.now()) / (60 * 1000)) 
      : 0;

    return NextResponse.json({
      success: true,
      pinConfigured: !!admin.securityPin,
      locked: isLocked,
      remainingMinutes,
      attempts: admin.securityPinAttempts || 0,
    });
  } catch (err: unknown) {
    console.error('Security PIN Status Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
