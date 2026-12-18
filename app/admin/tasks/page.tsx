'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { CheckSquare, Plus, X, CheckCircle2, Clock } from 'lucide-react';

interface TaskItem {
  _id: string;
  title: string;
  description?: string;
  status: string;
  priority: string;
  dueDate?: string;
  assignedToName?: string;
  relatedType?: string;
}

const VIEWS: Array<{ key: string; label: string }> = [
  { key: 'my', label: 'My Tasks' },
  { key: 'team', label: 'All Tasks' },
  { key: 'today', label: 'Due Today' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
];

const PRIORITY_STYLES: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-amber-100 text-amber-700',
  urgent: 'bg-red-100 text-red-700',
};

export default function TasksPage() {
  const [view, setView] = useState('my');
  const [items, setItems] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', priority: 'medium' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/tasks', { params: { view, search, page, limit: 25 }, headers });
      setItems(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.error || 'Could not load tasks' : 'Could not load tasks');
    } finally {
      setLoading(false);
    }
  }, [view, search, page, token]);

  useEffect(() => {
    load();
  }, [load]);

  const openForm = () => {
    setForm({ title: '', description: '', dueDate: '', priority: 'medium' });
    setFormError('');
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return setFormError('Title is required');
    setSaving(true);
    setFormError('');
    try {
      await axios.post(
        '/api/tasks',
        {
          title: form.title,
          description: form.description,
          priority: form.priority,
          dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        },
        { headers }
      );
      setShowForm(false);
      load();
    } catch (err) {
      setFormError(axios.isAxiosError(err) ? err.response?.data?.error || 'Could not save' : 'Could not save');
    } finally {
      setSaving(false);
    }
  };

  const complete = async (id: string) => {
    try {
      await axios.patch(`/api/tasks/${id}`, { status: 'completed' }, { headers });
      load();
    } catch {
      setError('Could not update task');
    }
  };

  return (
    <AdminLayout title="Tasks">
      <PageHeader
        title="Tasks"
        description="Team to-do list — assigned to admins and counsellors, tied to leads, students and applications."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Tasks' }]}
        actions={
          <button
            type="button"
            onClick={openForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2348] text-white text-xs font-bold hover:bg-[#12305f] transition"
          >
            <Plus size={14} /> New Task
          </button>
        }
      />

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search tasks…"
          className="flex-1 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#071832] text-slate-800 dark:text-slate-100"
        />
        <div className="flex flex-wrap gap-1.5">
          {VIEWS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => { setView(item.key); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                view === item.key
                  ? 'bg-[#0B2348] text-white dark:bg-[#D9A12E] dark:text-[#071832]'
                  : 'bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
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
          <EmptyState icon={CheckSquare} title="No tasks here" description="Create a task to keep track of follow-through work." />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => {
              const overdue = item.dueDate && new Date(item.dueDate).getTime() < Date.now() && item.status !== 'completed';
              return (
                <li key={item._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{item.title}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold capitalize ${PRIORITY_STYLES[item.priority] || PRIORITY_STYLES.medium}`}>
                        {item.priority}
                      </span>
                      {item.status !== 'open' && (
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 capitalize">
                          {item.status.replace('_', ' ')}
                        </span>
                      )}
                    </div>
                    {item.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{item.description}</p>}
                    <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5 flex-wrap">
                      {item.dueDate && (
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} /> {new Date(item.dueDate).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                        </span>
                      )}
                      {overdue && <span className="text-red-500 font-semibold">Overdue</span>}
                      {item.assignedToName && <span>• {item.assignedToName}</span>}
                    </p>
                  </div>

                  {item.status !== 'completed' && item.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => complete(item._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 shrink-0"
                    >
                      <CheckCircle2 size={13} /> Complete
                    </button>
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
              <h3 className="font-bold text-slate-900 dark:text-slate-100">New Task</h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-400"><X size={18} /></button>
            </div>

            {formError && <p className="text-xs text-red-600">{formError}</p>}

            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title *" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} placeholder="Description" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]">
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-[#0B2348] text-white text-sm font-bold disabled:opacity-50">
              {saving ? 'Saving…' : 'Create Task'}
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
