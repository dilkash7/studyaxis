'use client';

import Link from 'next/link';
import { Activity, Clock } from 'lucide-react';
import type { DashboardMetrics } from '@/lib/dashboardMetrics';

interface RecentActivityPanelProps {
  items: DashboardMetrics['recentActivity'];
}

function timeAgo(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  if (mins < 1440) return `${Math.floor(mins / 60)}h ago`;
  return `${Math.floor(mins / 1440)}d ago`;
}

function moduleHref(moduleName: string): string {
  const map: Record<string, string> = {
    colleges: '/admin/colleges',
    courses: '/admin/courses',
    fees: '/admin/fees',
    leads: '/admin/leads',
    'student-records': '/admin/student-records',
    settings: '/admin/settings',
    media: '/admin/media',
    brochures: '/admin/brochures',
    campuses: '/admin/campuses',
    admins: '/admin/admins',
  };
  return map[moduleName] || '/admin/audit-logs';
}

export default function RecentActivityPanel({ items }: RecentActivityPanelProps) {
  return (
    <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Activity size={18} className="text-[#D9A12E]" />
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recent Activity</h3>
        <Link href="/admin/audit-logs" className="ml-auto text-xs font-semibold text-[#0B2348] dark:text-[#D9A12E] hover:underline">
          Full audit trail
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-slate-400 py-6 text-center">No recorded activity yet.</p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[320px] overflow-y-auto">
          {items.map((item) => (
            <li key={item.id} className="py-2.5">
              <Link href={moduleHref(item.module)} className="block hover:text-[#D9A12E] transition">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.description || `${item.action} in ${item.module}`}
                </p>
                <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                  <span>{item.adminName}</span>
                  <span>•</span>
                  <span className="uppercase tracking-wide">{item.module}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock size={10} />
                    {timeAgo(item.createdAt)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
