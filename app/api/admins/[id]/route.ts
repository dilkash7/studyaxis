import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Admin from '@/models/Admin';
import College from '@/models/College';
import mongoose from 'mongoose';
import { requireSuperadmin } from '@/lib/adminAuth';
import bcrypt from 'bcryptjs';
import { ADMIN_PERMISSIONS } from '@/lib/adminPermissions';

const ADMIN_ROLES = ['superadmin', 'admin', 'college-admin', 'counsellor'] as const;
const PERMISSION_KEYS = ADMIN_PERMISSIONS;

function normalizePermissions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((permission): permission is string =>
    typeof permission === 'string' && PERMISSION_KEYS.includes(permission as (typeof PERMISSION_KEYS)[number])
  );
}

function makeDetailedPermissions(permissions: string[]) {
  return Object.fromEntries(PERMISSION_KEYS.map((permission) => [
    permission,
    permissions.includes(permission),
  ]));
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authorization = await requireSuperadmin(req);
    if (!authorization.authorized) {
      return NextResponse.json(
        { error: authorization.error },
        { status: authorization.status }
      );
    }
    const { id } = await params;
    await connectDB();
    const body = await req.json();

    const existingAdmin = await Admin.findById(id).select('role permissions').lean();
    if (!existingAdmin) return NextResponse.json({ error: 'Admin not found' }, { status: 404 });

    const role = typeof body.role === 'string' ? body.role : existingAdmin.role;
    if (!ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number])) {
      return NextResponse.json({ error: 'Invalid Admin role' }, { status: 400 });
    }
    const permissions = body.permissions === undefined
      ? existingAdmin.permissions || []
      : normalizePermissions(body.permissions);

    const updateData: Record<string, unknown> = {
      name: typeof body.name === 'string' ? body.name.trim() : undefined,
      email: typeof body.email === 'string' ? body.email.trim().toLowerCase() : undefined,
      role,
      permissions,
      detailedPermissions: makeDetailedPermissions(permissions),
      assignedCollegeId: null,
      assignedCollegeName: '',
    };

    if (role === 'college-admin') {
      if (!mongoose.Types.ObjectId.isValid(body.assignedCollegeId)) {
        return NextResponse.json({ error: 'A valid assigned college is required' }, { status: 400 });
      }
      const college = await College.findById(body.assignedCollegeId).select('_id name').lean();
      if (!college) {
        return NextResponse.json({ error: 'Assigned college not found' }, { status: 404 });
      }
      updateData.assignedCollegeId = college._id;
      updateData.assignedCollegeName = college.name;
    }

    // Only update password if a new one was provided
    if (body.password && body.password.trim() !== '') {
      updateData.password = await bcrypt.hash(body.password.trim(), 10);
    }

    const admin = await Admin.findByIdAndUpdate(id, updateData, {
      returnDocument: 'after',
      runValidators: true,
    }).select('-password -sessionToken');
    return NextResponse.json({ success: true, admin });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const authorization = await requireSuperadmin(req);
    if (!authorization.authorized) {
      return NextResponse.json(
        { error: authorization.error },
        { status: authorization.status }
      );
    }
    const { id } = await params;
    await connectDB();
    await Admin.findByIdAndDelete(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}