'use client';

import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import { ShieldCheck, Crown, School, PhoneCall, UserCog, ArrowRight } from 'lucide-react';
import { ADMIN_PERMISSIONS, PERMISSION_LABELS } from '@/lib/adminPermissions';

const ROLES = [
  {
    key: 'superadmin',
    label: 'Super Admin',
    icon: Crown,
    tone: 'bg-red-100 text-red-600',
    description: 'Full system access including admin management, audit logs, roles and all modules.',
    scope: 'Everything — cannot be restricted.',
  },
  {
    key: 'admin',
    label: 'Admin',
    icon: ShieldCheck,
    tone: 'bg-blue-100 text-blue-600',
    description: 'Operational administrator. Access is controlled per-module via the permission matrix on the Team Admins page.',
    scope: 'Configured permissions only.',
  },
  {
    key: 'college-admin',
    label: 'College Admin',
    icon: School,
    tone: 'bg-emerald-100 text-emerald-600',
    description: 'Scoped to a single assigned college. Manages that college\'s courses, campuses, fees and content.',
    scope: 'Assigned college only.',
  },
  {
    key: 'counsellor',
    label: 'Counsellor',
    icon: PhoneCall,
    tone: 'bg-violet-100 text-violet-600',
    description: 'Frontline CRM role — works assigned leads, follow-ups, counselling sessions, applications and tasks.',
    scope: 'Own records in CRM modules.',
  },
];

// Mirrors COUNSELLOR_PERMISSIONS in lib/adminGuard.ts — kept in sync manually for display.
const COUNSELLOR_MODULES = ['dashboard', 'leads', 'enquiries', 'followUps', 'counselling', 'applications', 'students', 'communications', 'notifications', 'tasks', 'calendar'];

export default function RolesPage() {
  return (
    <AdminLayout title="Roles & Permissions">
      <PageHeader
        title="Roles & Permissions"
        description="Access model overview. Grant or revoke module permissions per admin on the Team Admins page."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Roles & Permissions' }]}
        actions={
          <Link href="/admin/admins" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2348] text-white text-xs font-bold hover:bg-[#12305f] transition">
            <UserCog size={14} /> Manage Team
          </Link>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        {ROLES.map((role) => (
          <div key={role.key} className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
            <div className="flex items-center gap-3 mb-2">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${role.tone}`}><role.icon size={18} /></div>
              <div>
                <p className="font-bold text-slate-900 dark:text-slate-100">{role.label}</p>
                <p className="text-[10px] font-mono text-slate-400">{role.key}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{role.description}</p>
            <p className="text-[11px] font-semibold text-slate-400 mt-2">Scope: {role.scope}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Permission catalog */}
        <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-3">Permission catalog</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
            {ADMIN_PERMISSIONS.map((p) => (
              <p key={p} className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-[#D9A12E]" /> {PERMISSION_LABELS[p]}
              </p>
            ))}
          </div>
        </div>

        {/* Counsellor defaults */}
        <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 mb-1">Counsellor default modules</h3>
          <p className="text-[11px] text-slate-400 mb-3">Counsellors always have access to these modules, scoped to records assigned to them.</p>
          <ul className="grid grid-cols-2 gap-1.5">
            {COUNSELLOR_MODULES.map((m) => (
              <li key={m} className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <span className="w-1 h-1 rounded-full bg-violet-400" /> {PERMISSION_LABELS[m as keyof typeof PERMISSION_LABELS] || m}
              </li>
            ))}
          </ul>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Link href="/admin/admins" className="inline-flex items-center gap-1 text-xs font-bold text-[#D9A12E] hover:underline">
              Edit permissions per admin <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
