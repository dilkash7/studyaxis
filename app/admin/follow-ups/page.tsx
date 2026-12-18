'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { ListTodo, Plus, X, CheckCircle2, Clock, CalendarClock, XCircle } from 'lucide-react';

type Tab = 'today' | 'upcoming' | 'overdue' | 'completed' | 'cancelled';

interface FollowUpItem {
  _id: string;
  title: string;
  notes?: string;
  dueAt: string;
  priority: string;
  status: string;
  leadId?: string;
  studentId?: string;
  assignedToName?: string;
  outcome?: string;
}

interface LeadOption {
  _id: string;
  name: string;
  phone?: string;
}

const TABS: Array<{ key: Tab; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

const PRIORITY_STYLES: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-amber-100 text-amber-700',
  urgent: 'bg-red-100 text-red-700',
};

export default function FollowUpsPage() {
  const [tab, setTab] = useState<Tab>('today');
  const [items, setItems] = useState<FollowUpItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [leads, setLeads] = useState<LeadOption[]>([]);
  const [form, setForm] = useState({ title: '', notes: '', dueAt: '', priority: 'medium', leadId: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/follow-ups', { params: { tab, page, limit: 25 }, headers });
      setItems(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.error || 'Failed to load follow-ups' : 'Failed to load follow-ups');
    } finally {
      setLoading(false);
    }
  }, [tab, page, token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    axios.get('/api/leads', { headers })
      .then((res) => setLeads(Array.isArray(res.data) ? res.data.slice(0, 100) : []))
      .catch(() => {});
  }, [token]);

  const openForm = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    setForm({
      title: '',
      notes: '',
      dueAt: tomorrow.toISOString().slice(0, 16),
      priority: 'medium',
      leadId: '',
    });
    setFormError('');
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setFormError('Title is required');
    if (!form.leadId) return setFormError('Select a lead to follow up on');
    if (!form.dueAt) return setFormError('Due date is required');

    setSaving(true);
    setFormError('');
    try {
      await axios.post(
        '/api/follow-ups',
        {
          title: form.title,
          notes: form.notes,
          dueAt: new Date(form.dueAt).toISOString(),
          priority: form.priority,
          leadId: form.leadId,
        },
        { headers }
      );
      setShowForm(false);
      setTab('upcoming');
      load();
    } catch (err) {
      setFormError(axios.isAxiosError(err) ? err.response?.data?.error || 'Could not save' : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, status: 'completed' | 'cancelled', outcome?: string) => {
    try {
      await axios.patch(`/api/follow-ups/${id}`, { status, outcome }, { headers });
      load();
    } catch {
      setError('Could not update follow-up');
    }
  };

  const reschedule = async (item: FollowUpItem) => {
    const next = new Date(Math.max(Date.now(), new Date(item.dueAt).getTime()) + 86400000);
    try {
      await axios.patch(`/api/follow-ups/${item._id}`, { dueAt: next.toISOString() }, { headers });
      load();
    } catch {
      setError('Could not reschedule follow-up');
    }
  };

  return (
    <AdminLayout title="Follow-ups">
      <PageHeader
        title="Follow-ups"
        description="Tasks due for leads and students — complete, reschedule or cancel them from here."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Admissions & CRM' }, { label: 'Follow-ups' }]}
        actions={
          <button
            type="button"
            onClick={openForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2348] text-white text-xs font-bold hover:bg-[#12305f] transition"
          >
            <Plus size={14} /> New Follow-up
          </button>
        }
      />

      <div className="flex flex-wrap gap-1.5 mb-4">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => { setTab(item.key); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              tab === item.key
                ? 'bg-[#0B2348] text-white dark:bg-[#D9A12E] dark:text-[#071832]'
                : 'bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-[#D9A12E]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={load} className="font-bold underline">Retry</button>
        </div>
      )}

      <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title={`No ${tab} follow-ups`}
            description="Create a follow-up to make sure every lead gets contacted on time."
            action={
              <button type="button" onClick={openForm} className="px-3 py-1.5 rounded-lg bg-[#0B2348] text-white text-xs font-bold">
                New Follow-up
              </button>
            }
          />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => {
              const overdue = new Date(item.dueAt).getTime() < Date.now() && item.status === 'pending';
              return (
                <li key={item._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{item.title}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold capitalize ${PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.medium}`}>
                        {item.priority}
                      </span>
                      {item.status !== 'pending' && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 capitalize">
                          {item.status}
                        </span>
                      )}
                    </div>
                    {item.notes && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{item.notes}</p>}
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={11} /> {new Date(item.dueAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                      {overdue && <span className="text-red-500 font-semibold">Overdue</span>}
                      {item.assignedToName && <span>• {item.assignedToName}</span>}
                    </p>
                  </div>

                  {item.status === 'pending' && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateStatus(item._id, 'completed', 'Completed from follow-ups page')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100"
                      >
                        <CheckCircle2 size={13} /> Done
                      </button>
                      <button
                        type="button"
                        onClick={() => reschedule(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100"
                      >
                        <CalendarClock size={13} /> +1 day
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(item._id, 'cancelled')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold hover:bg-slate-200"
                      >
                        <XCircle size={13} /> Cancel
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        {totalPages > 1 && (
          <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40">Previous</button>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="bg-white dark:bg-[#0B2348] rounded-2xl w-full max-w-md p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">New Follow-up</h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-400"><X size={18} /></button>
            </div>

            {formError && <p className="text-xs text-red-600">{formError}</p>}

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Lead *</label>
              <select
                value={form.leadId}
                onChange={(e) => setForm({ ...form, leadId: e.target.value })}
                className="w-full mt-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]"
              >
                <option value="">Select a lead…</option>
                {leads.map((lead) => (
                  <option key={lead._id} value={lead._id}>{lead.name} {lead.phone ? `• ${lead.phone}` : ''}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Title *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Call about MBBS fee structure"
                className="w-full mt-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Due *</label>
              <input
                type="datetime-local"
                value={form.dueAt}
                onChange={(e) => setForm({ ...form, dueAt: e.target.value })}
                className="w-full mt-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full mt-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Notes</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                className="w-full mt-1 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-xl bg-[#0B2348] text-white text-sm font-bold disabled:opacity-50"
            >
              {saving ? 'Saving…' : 'Create Follow-up'}
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
