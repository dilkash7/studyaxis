import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import Admin from '@/models/Admin';
import { connectDB } from '@/lib/mongodb';
import { requireAuth } from '@/lib/auth';
import { logAdminAction } from '@/lib/adminLog';

export type AdminRole = 'superadmin' | 'admin' | 'college-admin' | 'counsellor';

/**
 * Module permission keys. These match the admin panel navigation sections and
 * the `detailedPermissions` map stored on the Admin document.
 */
export type AdminPermission =
  | 'dashboard'
  | 'analytics'
  | 'auditLogs'
  | 'students'
  | 'studentRecords'
  | 'leads'
  | 'enquiries'
  | 'followUps'
  | 'counselling'
  | 'applications'
  | 'counsellors'
  | 'colleges'
  | 'campuses'
  | 'courses'
  | 'fees'
  | 'feeTemplates'
  | 'scholarships'
  | 'content'
  | 'communications'
  | 'notifications'
  | 'payments'
  | 'media'
  | 'bulkImport'
  | 'ocr'
  | 'tickets'
  | 'locations'
  | 'categories'
  | 'brochures'
  | 'chatbot'
  | 'archive'
  | 'systemHealth'
  | 'failedOperations'
  | 'admins'
  | 'roles'
  | 'settings'
  | 'tasks'
  | 'calendar'
  | 'automation';

export type AdminAction = 'view' | 'create' | 'edit' | 'delete' | 'publish' | 'export' | 'import' | 'approve' | 'settings';

/** Modules a counsellor is allowed to work in (scoped to their own records). */
const COUNSELLOR_PERMISSIONS: readonly AdminPermission[] = [
  'dashboard',
  'leads',
  'enquiries',
  'followUps',
  'counselling',
  'applications',
  'students',
  'communications',
  'notifications',
  'tasks',
  'calendar',
];

export interface AdminSession {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  assignedCollegeId: string | null;
  permissions: string[];
  detailedPermissions: Record<string, boolean>;
}

export interface AdminGuardOptions {
  /** Module permission required for this request. */
  permission?: AdminPermission;
  /** What the caller is doing — used for audit logs and scope checks. */
  action?: AdminAction;
  /** Restrict to superadmin (admin management, roles, system settings). */
  requireSuperadmin?: boolean;
  /** Campus/college scoped resource id, enforced for college-admins. */
  collegeId?: string | null;
  /** Let counsellors through even outside the default counsellor module set. */
  allowCounsellor?: boolean;
}

export type AdminGuardResult =
  | { ok: true; admin: AdminSession }
  | { ok: false; response: NextResponse };

const ROLES: readonly AdminRole[] = ['superadmin', 'admin', 'college-admin', 'counsellor'];

function deny(status: number, error: string): AdminGuardResult {
  return { ok: false, response: NextResponse.json({ error }, { status }) };
}

function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && (ROLES as readonly string[]).includes(value);
}

function resolvePermission(
  admin: { role: AdminRole; permissions: string[]; detailedPermissions: Record<string, boolean> },
  permission: AdminPermission
): boolean {
  const detailed = admin.detailedPermissions?.[permission];
  if (typeof detailed === 'boolean') return detailed;
  // Fall back to the legacy string permission list for keys without a default.
  return admin.permissions?.includes(permission) === true;
}

/**
 * Single authorization entry point for admin API routes.
 *
 * Enforces: valid admin JWT (student tokens rejected), active admin record with a
 * matching session token, role rules, and per-module permissions.
 */
export async function requireAdminApi(
  req: NextRequest,
  options: AdminGuardOptions = {}
): Promise<AdminGuardResult> {
  const payload = requireAuth(req);
  if (!payload) return deny(401, 'Unauthorized');

  if (payload.role === 'student') {
    return deny(403, 'Admin account required');
  }

  const adminId = typeof payload.id === 'string' ? payload.id : '';
  if (!mongoose.Types.ObjectId.isValid(adminId)) {
    return deny(403, 'Admin account required');
  }

  await connectDB();
  const admin = await Admin.findById(adminId)
    .select('_id name email role isActive sessionToken assignedCollegeId permissions detailedPermissions')
    .lean();

  if (!admin || !isAdminRole(admin.role)) {
    return deny(403, 'Admin account required');
  }

  if (admin.isActive === false) {
    return deny(403, 'Account is deactivated');
  }

  if (!admin.sessionToken || (payload.sessionToken && admin.sessionToken !== payload.sessionToken)) {
    return deny(401, 'Admin session is no longer active');
  }

  const session: AdminSession = {
    id: admin._id.toString(),
    name: admin.name || 'Admin',
    email: admin.email || '',
    role: admin.role,
    assignedCollegeId: admin.assignedCollegeId?.toString() || null,
    permissions: admin.permissions || [],
    detailedPermissions: admin.detailedPermissions || {},
  };

  if (options.requireSuperadmin && session.role !== 'superadmin') {
    return deny(403, 'Superadmin account required');
  }

  if (session.role === 'superadmin') {
    return { ok: true, admin: session };
  }

  if (session.role === 'counsellor') {
    if (options.requireSuperadmin) return deny(403, 'Superadmin account required');
    if (options.permission && !options.allowCounsellor && !COUNSELLOR_PERMISSIONS.includes(options.permission)) {
      return deny(403, 'You do not have permission to access this module');
    }
    return { ok: true, admin: session };
  }

  if (session.role === 'college-admin') {
    if (options.collegeId) {
      if (!session.assignedCollegeId || session.assignedCollegeId !== options.collegeId) {
        return deny(403, 'Access is restricted to your assigned college');
      }
    }
    if (options.permission && !resolvePermission(session, options.permission)) {
      return deny(403, 'You do not have permission to access this module');
    }
    return { ok: true, admin: session };
  }

  // role === 'admin'
  if (options.permission && !resolvePermission(session, options.permission)) {
    return deny(403, 'You do not have permission to access this module');
  }

  if (options.collegeId && session.assignedCollegeId && session.assignedCollegeId !== options.collegeId) {
    return deny(403, 'Access is restricted to your assigned college');
  }

  return { ok: true, admin: session };
}

/**
 * Synchronous JWT-only check for admin routes that only need to reject
 * non-admin callers. Student tokens are signed with the same secret, so
 * checking the role claim is what separates them from admin sessions.
 * Prefer `requireAdminApi` where per-module permissions or session revocation matter.
 */
export function requireAdminToken(req: NextRequest) {
  const payload = requireAuth(req);
  if (!payload) return null;
  if (!isAdminRole(payload.role)) return null;
  return payload;
}

/** Shorthand for routes that need a superadmin (admins, roles, system settings). */
export async function requireSuperadminApi(req: NextRequest): Promise<AdminGuardResult> {
  return requireAdminApi(req, { requireSuperadmin: true });
}

/** Resolves the caller's admin session without enforcing a module permission. */
export async function requireAuthenticatedAdmin(req: NextRequest): Promise<AdminGuardResult> {
  return requireAdminApi(req, {});
}

/**
 * Counsellor-scoped records: only the record's assigned admin may act on it.
 * Superadmins and admins bypass the check.
 */
export function isOwnRecord(admin: AdminSession, assignedTo?: string | null): boolean {
  if (admin.role === 'superadmin' || admin.role === 'admin') return true;
  if (!assignedTo) return false;
  return String(assignedTo) === admin.id;
}

export function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '';
}

interface AuditParams {
  action: 'login' | 'logout' | 'create' | 'update' | 'delete' | 'upload' | 'permission_change' | 'export' | 'other';
  module: string;
  description?: string;
  targetId?: string;
  targetName?: string;
  metadata?: Record<string, unknown>;
}

/** Writes an audit entry for an admin action, never throwing into the request flow. */
export async function auditAdmin(req: NextRequest, admin: AdminSession, params: AuditParams): Promise<void> {
  await logAdminAction({
    adminId: admin.id,
    adminName: admin.name,
    adminEmail: admin.email,
    action: params.action,
    module: params.module,
    description: params.description,
    targetId: params.targetId,
    targetName: params.targetName,
    metadata: params.metadata,
    ipAddress: clientIp(req),
    userAgent: req.headers.get('user-agent') || '',
  });
}

/** Helper for consistent validation errors. */
export function badRequest(error: string): NextResponse {
  return NextResponse.json({ error }, { status: 400 });
}
