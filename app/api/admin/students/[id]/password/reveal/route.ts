import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Student from '@/models/Student';
import StudentAuditLog from '@/models/StudentAuditLog';
import { requireAdminApi } from '@/lib/adminGuard';
import { verifyToken } from '@/lib/auth';
import { openPassword } from '@/lib/passwordVault';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const guard = await requireAdminApi(req);
    if (!guard.ok) return guard.response;
    if (!['admin', 'superadmin'].includes(guard.admin.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = await params;
    const { clearanceToken } = await req.json();

    if (!clearanceToken) {
      return NextResponse.json({ error: 'Security clearance required.' }, { status: 401 });
    }

    const clearance = verifyToken(clearanceToken);
    if (
      !clearance ||
      clearance.clearance !== 'reveal_password' ||
      String(clearance.adminId) !== guard.admin.id
    ) {
      return NextResponse.json({ error: 'Security clearance expired or invalid. Please verify your PIN again.' }, { status: 401 });
    }

    await connectDB();

    const student = await Student.findById(id)
      .select('+vaultIv +vaultTag +vaultData');

    if (!student) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 });
    }

    if (!student.vaultIv || !student.vaultTag || !student.vaultData) {
      return NextResponse.json({
        success: false,
        unavailable: true,
        message: 'No stored password copy exists for this student. Copies are created when a password is set or on the student\'s next login.',
      });
    }

    let password: string;
    try {
      password = openPassword({
        vaultIv: student.vaultIv,
        vaultTag: student.vaultTag,
        vaultData: student.vaultData,
      });
    } catch {
      return NextResponse.json({
        success: false,
        unavailable: true,
        message: 'Stored password copy could not be decrypted.',
      });
    }

    await StudentAuditLog.create({
      studentId: student._id,
      userId: student.userId,
      eventType: 'PASSWORD_REVEAL_REQUESTED',
      initiatedBy: 'admin',
      adminId: guard.admin.id,
      adminName: guard.admin.email,
      metadata: { method: 'security_pin_clearance' },
    });

    return NextResponse.json(
      { success: true, password },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (err: unknown) {
    console.error('Password Reveal Error:', err);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
