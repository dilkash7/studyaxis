'use client';

import Link from 'next/link';
import { CalendarClock, PhoneCall, FileWarning, AlertTriangle, Plus } from 'lucide-react';
import type { DashboardMetrics } from '@/lib/dashboardMetrics';

interface TodayOperationsPanelProps {
  today: DashboardMetrics['today'];
}

const QUICK_ACTIONS = [
  { label: 'Add Student', href: '/admin/students' },
  { label: 'Add College', href: '/admin/colleges' },
  { label: 'Create Enquiry', href: '/admin/inquiries' },
  { label: 'Add Course', href: '/admin/courses' },
  { label: 'Record Payment', href: '/admin/payments' },
  { label: 'Create Notice', href: '/admin/notices' },
  { label: 'Schedule Counselling', href: '/admin/leads' },
  { label: 'Create Task', href: '/admin/leads' },
];

function formatTime(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export default function TodayOperationsPanel({ today }: TodayOperationsPanelProps) {
  const hasNothing = today.followUps.length === 0 && today.counselling.length === 0 && today.overdueTasks === 0 && today.pendingDocuments === 0;

  return (
    <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <CalendarClock size={18} className="text-[#D9A12E]" />
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Today Operations</h3>
      </div>

      {hasNothing ? (
        <p className="text-sm text-slate-400 text-center py-3">Nothing scheduled for today.</p>
      ) : (
        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-2">
            <PhoneCall size={15} className="text-blue-500 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-slate-700 dark:text-slate-200">Follow-ups ({today.followUps.length})</p>
              {today.followUps.length === 0 ? (
                <p className="text-xs text-slate-400">None due today</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {today.followUps.map((item) => (
                    <li key={item.id} className="text-xs text-slate-600 dark:text-slate-300 flex justify-between gap-2">
                      <span className="truncate">{item.title}</span>
                      <span className="text-slate-400 shrink-0">{formatTime(item.dueAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2">
            <CalendarClock size={15} className="text-purple-500 mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-slate-700 dark:text-slate-200">Counselling ({today.counselling.length})</p>
              {today.counselling.length === 0 ? (
                <p className="text-xs text-slate-400">No sessions today</p>
              ) : (
                <ul className="mt-1 space-y-1">
                  {today.counselling.map((item) => (
                    <li key={item.id} className="text-xs text-slate-600 dark:text-slate-300 flex justify-between gap-2">
                      <span className="truncate">{item.name}</span>
                      <span className="text-slate-400 shrink-0">{formatTime(item.scheduledAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link href="/admin/applications?status=Documents%20Pending" className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 transition">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <FileWarning size={13} /> Pending documents
              </div>
              <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{today.pendingDocuments}</p>
            </Link>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 px-3 py-2">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <AlertTriangle size={13} /> Overdue tasks
              </div>
              <p className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{today.overdueTasks}</p>
            </div>
          </div>
        </div>
      )}

      <div>
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
          <Plus size={13} /> Quick actions
        </p>
        <div className="flex flex-wrap gap-2">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#D9A12E] hover:text-[#D9A12E] transition"
            >
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
