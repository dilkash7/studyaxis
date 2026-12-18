'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { Users, PhoneCall, CalendarClock, CheckSquare, AlertTriangle, RefreshCw } from 'lucide-react';

interface Counsellor {
  id: string;
  name: string;
  email: string;
  role: string;
  lastLogin?: string | null;
  metrics: {
    leadsAssigned: number;
    activeLeads: number;
    followUpsPending: number;
    followUpsOverdue: number;
    followUpsCompleted: number;
    counsellingSessions: number;
    upcomingSessions: number;
    openTasks: number;
  };
}

export default function CounsellorsPage() {
  const [data, setData] = useState<{ counsellors: Counsellor[]; unassigned: { leads: number; followUps: number } } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/counsellors', { headers });
      setData(res.data);
    } catch {
      setError('Could not load counsellor data');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const Metric = ({ icon: Icon, label, value, warn }: { icon: any; label: string; value: number; warn?: boolean }) => (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${warn && value > 0 ? 'bg-red-50 dark:bg-red-950/30' : 'bg-slate-50 dark:bg-slate-800/50'}`}>
      <Icon size={14} className={warn && value > 0 ? 'text-red-500' : 'text-slate-400'} />
      <div>
        <p className={`text-sm font-extrabold leading-none ${warn && value > 0 ? 'text-red-600' : 'text-slate-800 dark:text-slate-100'}`}>{value}</p>
        <p className="text-[10px] text-slate-400 mt-0.5">{label}</p>
      </div>
    </div>
  );

  return (
    <AdminLayout title="Counsellors">
      <PageHeader
        title="Counsellors"
        description="Team workload — leads, follow-ups, counselling sessions and tasks per counsellor."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Counsellors' }]}
        actions={
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
            <RefreshCw size={14} /> Refresh
          </button>
        }
      />

      {error && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">{error}</div>
      )}

      {data && (data.unassigned.leads > 0 || data.unassigned.followUps > 0) && (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <AlertTriangle size={15} />
          <span>
            {data.unassigned.leads} unassigned lead{data.unassigned.leads === 1 ? '' : 's'} and {data.unassigned.followUps} unassigned follow-up{data.unassigned.followUps === 1 ? '' : 's'} need attention.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
          ))
        ) : !data || data.counsellors.length === 0 ? (
          <div className="col-span-full">
            <EmptyState icon={Users} title="No counsellors" description="Counsellor and admin accounts will appear here with their workload." />
          </div>
        ) : (
          data.counsellors.map((c) => (
            <div key={c.id} className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-slate-900 dark:text-slate-100">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.email}</p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${c.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-violet-100 text-violet-700'}`}>
                  {c.role}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Metric icon={Users} label="Leads" value={c.metrics.leadsAssigned} />
                <Metric icon={Users} label="Active leads" value={c.metrics.activeLeads} />
                <Metric icon={PhoneCall} label="Pending follow-ups" value={c.metrics.followUpsPending} />
                <Metric icon={AlertTriangle} label="Overdue" value={c.metrics.followUpsOverdue} warn />
                <Metric icon={PhoneCall} label="Completed follow-ups" value={c.metrics.followUpsCompleted} />
                <Metric icon={CalendarClock} label="Counselling sessions" value={c.metrics.counsellingSessions} />
                <Metric icon={CalendarClock} label="Upcoming sessions" value={c.metrics.upcomingSessions} />
                <Metric icon={CheckSquare} label="Open tasks" value={c.metrics.openTasks} />
              </div>
              {c.lastLogin && (
                <p className="text-[11px] text-slate-400 mt-3">
                  Last login: {new Date(c.lastLogin).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
              )}
            </div>
          ))
        )}
      </div>
    </AdminLayout>
  );
}
