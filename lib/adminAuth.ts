import mongoose from 'mongoose';
import { NextRequest } from 'next/server';
import Admin from '@/models/Admin';
import { connectDB } from '@/lib/mongodb';
import { requireAuth } from '@/lib/auth';

const ADMIN_ROLES = ['superadmin', 'admin', 'college-admin', 'counsellor'] as const;

type AdminRole = (typeof ADMIN_ROLES)[number];
type AdminPermission = 'colleges' | 'campuses' | 'media' | 'brochures' | 'fees';

interface AdminIdentity {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  assignedCollegeId: string | null;
  permissions: string[];
  detailedPermissions: Record<string, boolean>;
}

interface AdminAuthorizationOptions {
  collegeId?: string | null;
  permission?: AdminPermission;
}

type AdminAuthorization =
  | {
      authorized: true;
      user: AdminIdentity;
    }
  | {
      authorized: false;
      status: 401 | 403;
      error: string;
    };

function isAdminRole(role: unknown): role is AdminRole {
  return typeof role === 'string' && ADMIN_ROLES.some((adminRole) => adminRole === role);
}

export async function requireAdmin(
  req: NextRequest,
  options: AdminAuthorizationOptions = {}
): Promise<AdminAuthorization> {
  const payload = requireAuth(req);
  if (!payload) {
    return { authorized: false, status: 401, error: 'Unauthorized' };
  }
  if (payload.role === 'student') {
    return { authorized: false, status: 403, error: 'Admin account required' };
  }

  const adminId = typeof payload.id === 'string' ? payload.id : '';
  if (!mongoose.Types.ObjectId.isValid(adminId)) {
    return { authorized: false, status: 403, error: 'Admin account required' };
  }

  await connectDB();
  const admin = await Admin.findById(adminId)
    .select('_id name email role isActive sessionToken assignedCollegeId permissions detailedPermissions')
    .lean();

  if (!admin) {
    return { authorized: false, status: 403, error: 'Admin account required' };
  }

  if (admin.isActive === false || admin.sessionToken === null) {
    return { authorized: false, status: 401, error: 'Admin session is no longer active' };
  }

  if (!isAdminRole(admin.role)) {
    return { authorized: false, status: 403, error: 'Admin account required' };
  }

  if (admin.role === 'counsellor') {
    return { authorized: false, status: 403, error: 'Counsellor accounts cannot manage this content' };
  }

  const assignedCollegeId = admin.assignedCollegeId?.toString() || null;
  if (admin.role === 'college-admin') {
    if (!assignedCollegeId || !options.collegeId || !options.permission) {
      return { authorized: false, status: 403, error: 'Assigned college and permission are required' };
    }

    if (!mongoose.Types.ObjectId.isValid(options.collegeId) || assignedCollegeId !== options.collegeId) {
      return { authorized: false, status: 403, error: 'Access is restricted to the assigned college' };
    }

    const detailedPermission = admin.detailedPermissions?.[options.permission];
    const hasPermission = typeof detailedPermission === 'boolean'
      ? detailedPermission
      : admin.permissions?.includes(options.permission) === true;
    if (!hasPermission) {
      return { authorized: false, status: 403, error: 'You do not have permission to manage this content' };
    }
  }

  return {
    authorized: true,
    user: {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      assignedCollegeId,
      permissions: admin.permissions || [],
      detailedPermissions: admin.detailedPermissions || {},
    },
  };
}

export async function requireSuperadmin(req: NextRequest): Promise<AdminAuthorization> {
  const authorization = await requireAdmin(req);
  if (!authorization.authorized) return authorization;
  if (authorization.user.role !== 'superadmin') {
    return { authorized: false, status: 403, error: 'Superadmin account required' };
  }
  return authorization;
}
