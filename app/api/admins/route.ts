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

export async function GET(req: NextRequest) {
  try {
    const authorization = await requireSuperadmin(req);
    if (!authorization.authorized) {
      return NextResponse.json(
        { error: authorization.error },
        { status: authorization.status }
      );
    }
    await connectDB();
    const admins = await Admin.find().select('-password -sessionToken').lean();
    return NextResponse.json(admins);
  } catch (err) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const authorization = await requireSuperadmin(req);
    if (!authorization.authorized) {
      return NextResponse.json(
        { error: authorization.error },
        { status: authorization.status }
      );
    }
    await connectDB();
    const body = await req.json();

    if (typeof body.password !== 'string' || body.password.trim() === '') {
      return NextResponse.json({ error: 'Password is required' }, { status: 400 });
    }

    const cleanEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const cleanName = typeof body.name === 'string' ? body.name.trim() : '';
    const role = typeof body.role === 'string' ? body.role : 'admin';
    const permissions = normalizePermissions(body.permissions);
    if (!cleanEmail || !cleanName) {
      return NextResponse.json({ error: 'Name and valid email are required' }, { status: 400 });
    }
    if (!ADMIN_ROLES.includes(role as (typeof ADMIN_ROLES)[number])) {
      return NextResponse.json({ error: 'Invalid Admin role' }, { status: 400 });
    }

    let assignedCollegeId: mongoose.Types.ObjectId | undefined;
    let assignedCollegeName: string | undefined;
    if (role === 'college-admin') {
      if (!mongoose.Types.ObjectId.isValid(body.assignedCollegeId)) {
        return NextResponse.json({ error: 'A valid assigned college is required' }, { status: 400 });
      }
      const college = await College.findById(body.assignedCollegeId).select('_id name').lean();
      if (!college) {
        return NextResponse.json({ error: 'Assigned college not found' }, { status: 404 });
      }
      assignedCollegeId = college._id;
      assignedCollegeName = college.name;
    }

    const existingAdmin = await Admin.findOne({
      $or: [
        { email: cleanEmail },
        { email: { $regex: new RegExp(`^${cleanEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } }
      ]
    });
    if (existingAdmin) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    const hashed = await bcrypt.hash(body.password.trim(), 10);
    const admin = await Admin.create({
      name: cleanName,
      email: cleanEmail,
      password: hashed,
      role,
      permissions,
      detailedPermissions: makeDetailedPermissions(permissions),
      assignedCollegeId,
      assignedCollegeName,
    });

    return NextResponse.json({
      success: true,
      admin: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
        detailedPermissions: admin.detailedPermissions,
        assignedCollegeId: admin.assignedCollegeId,
        assignedCollegeName: admin.assignedCollegeName,
      },
    });
  } catch (err: any) {
    if (err.code === 11000) return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
