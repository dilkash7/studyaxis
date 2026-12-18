import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { requireAdminApi } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

// GET /api/admin/team — minimal directory of active admins for assignment dropdowns.
// (Full admin management stays behind /api/admins which is superadmin-only.)
export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi(req, { action: 'view' });
    if (!guard.ok) return guard.response;

    await connectDB();
    const team = await Admin.find({ isActive: true })
      .select('name email role')
      .sort({ name: 1 })
      .lean();

    return NextResponse.json({
      success: true,
      data: team.map((a: any) => ({ id: String(a._id), name: a.name, email: a.email, role: a.role })),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
