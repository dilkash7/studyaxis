import { NextRequest, NextResponse } from 'next/server';
import { requireAdminToken } from '@/lib/adminGuard';

/**
 * Password visibility has been permanently disabled.
 *
 * Student passwords are stored as one-way bcrypt hashes only. Reversibly
 * encrypted password copies are no longer created, and this endpoint never
 * returns plaintext credentials. Admins must use the password reset
 * workflow (POST /api/admin/students/[id]/password) instead.
 */
export async function POST(req: NextRequest) {
  const adminPayload = requireAdminToken(req);
  if (!adminPayload || !['admin', 'superadmin'].includes(adminPayload.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({
    success: false,
    unavailable: true,
    message: 'Password visibility is disabled for security. Use the password reset option to set a new temporary password for the student.',
  });
}
