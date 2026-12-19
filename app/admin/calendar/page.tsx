'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { CalendarDays, ChevronLeft, ChevronRight, PhoneCall, GraduationCap, CheckSquare, Bell, FileCheck } from 'lucide-react';

interface CalendarEvent {
  id: string;
  type: 'follow_up' | 'counselling' | 'task' | 'notice' | 'deadline';
  title: string;
  date: string;
  status: string;
  priority?: string;
  href: string;
  assignee?: string;
}

const TYPE_META: Record<string, { label: string; icon: any; color: string }> = {
  follow_up: { label: 'Follow-up', icon: PhoneCall, color: 'bg-amber-100 text-amber-800 border-amber-200' },
  counselling: { label: 'Counselling', icon: GraduationCap, color: 'bg-violet-100 text-violet-800 border-violet-200' },
  task: { label: 'Task', icon: CheckSquare, color: 'bg-blue-100 text-blue-800 border-blue-200' },
  notice: { label: 'Notice', icon: Bell, color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  deadline: { label: 'Review', icon: FileCheck, color: 'bg-red-100 text-red-800 border-red-200' },
};

function startOfMonth(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}
function addMonths(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth() + n, 1);
}

export default function CalendarPage() {
  const [cursor, setCursor] = useState(() => startOfMonth(new Date()));
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const range = useMemo(() => {
    const from = startOfMonth(addMonths(cursor, -1));
    const to = new Date(addMonths(cursor, 2).getTime() - 1);
    return { from: from.toISOString(), to: to.toISOString() };
  }, [cursor]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/calendar', { params: range, headers });
      setEvents(res.data.events || []);
    } catch {
      setError('Could not load calendar events');
    } finally {
      setLoading(false);
    }
  }, [range.from, range.to, token]);

  useEffect(() => { load(); }, [load]);

  // Map events by day key (YYYY-MM-DD)
  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      const key = new Date(e.date).toISOString().slice(0, 10);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(e);
    }
    return map;
  }, [events]);

  const cells = useMemo(() => {
    const first = startOfMonth(cursor);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cells: Array<{ date: Date; inMonth: boolean } | null> = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ date: new Date(cursor.getFullYear(), cursor.getMonth(), d), inMonth: true });
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [cursor]);

  const todayKey = new Date().toISOString().slice(0, 10);
  const upcoming = useMemo(
    () => events.filter((e) => new Date(e.date).getTime() >= Date.now() - 864e5).slice(0, 15),
    [events]
  );

  return (
    <AdminLayout title="Calendar">
      <PageHeader
        title="Operations Calendar"
        description="Follow-ups, counselling sessions, tasks, notices and application reviews in one timeline."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Calendar' }]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Month grid */}
        <div className="xl:col-span-2 bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-slate-900 dark:text-slate-100">
              {cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex gap-1">
              <button type="button" onClick={() => setCursor(addMonths(cursor, -1))} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><ChevronLeft size={16} /></button>
              <button type="button" onClick={() => setCursor(startOfMonth(new Date()))} className="px-2 py-1 rounded-lg text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800">Today</button>
              <button type="button" onClick={() => setCursor(addMonths(cursor, 1))} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"><ChevronRight size={16} /></button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-slate-100 dark:bg-slate-800 rounded-xl overflow-hidden">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="bg-slate-50 dark:bg-[#0B2348] text-[10px] font-bold uppercase tracking-wider text-slate-400 text-center py-1.5">{d}</div>
            ))}
            {cells.map((cell, i) => {
              if (!cell) return <div key={`e-${i}`} className="bg-white dark:bg-[#0B2348] min-h-[72px]" />;
              const key = cell.date.toISOString().slice(0, 10);
              const dayEvents = byDay.get(key) || [];
              const isToday = key === todayKey;
              return (
                <div key={key} className={`bg-white dark:bg-[#0B2348] min-h-[72px] p-1.5 ${isToday ? 'ring-2 ring-inset ring-[#D9A12E]' : ''}`}>
                  <span className={`text-[11px] font-bold ${isToday ? 'text-[#D9A12E]' : 'text-slate-500 dark:text-slate-400'}`}>{cell.date.getDate()}</span>
                  <div className="mt-1 space-y-0.5">
                    {dayEvents.slice(0, 3).map((e) => {
                      const meta = TYPE_META[e.type] || TYPE_META.task;
                      const Icon = meta.icon;
                      return (
                        <Link key={e.id} href={e.href} className={`flex items-center gap-1 text-[10px] font-semibold px-1 py-0.5 rounded border ${meta.color} truncate`}>
                          <Icon size={10} className="shrink-0" />
                          <span className="truncate">{e.title}</span>
                        </Link>
                      );
                    })}
                    {dayEvents.length > 3 && (
                      <p className="text-[10px] text-slate-400 pl-1">+{dayEvents.length - 3} more</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming list */}
        <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-3 flex items-center gap-2">
            <CalendarDays size={16} className="text-[#D9A12E]" /> Upcoming
          </h3>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />)}</div>
          ) : error ? (
            <p className="text-xs text-red-500">{error}</p>
          ) : upcoming.length === 0 ? (
            <EmptyState icon={CalendarDays} title="Nothing scheduled" description="No events in the coming weeks." />
          ) : (
            <ul className="space-y-2">
              {upcoming.map((e) => {
                const meta = TYPE_META[e.type] || TYPE_META.task;
                const Icon = meta.icon;
                const overdue = new Date(e.date).getTime() < Date.now();
                return (
                  <li key={e.id}>
                    <Link href={e.href} className="flex items-start gap-2.5 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 transition">
                      <span className={`mt-0.5 p-1.5 rounded-lg border ${meta.color}`}><Icon size={13} /></span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{e.title}</p>
                        <p className={`text-[11px] mt-0.5 ${overdue ? 'text-red-500 font-semibold' : 'text-slate-400'}`}>
                          {new Date(e.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                          {e.assignee ? ` · ${e.assignee}` : ''}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
