'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { CalendarClock, Plus, X } from 'lucide-react';

interface SessionItem {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  interest?: string;
  notes?: string;
  counsellorName?: string;
  scheduledAt?: string;
  mode: string;
  status: string;
  outcome?: string;
}

const STATUS_TABS = ['all', 'requested', 'scheduled', 'completed', 'cancelled', 'no_show'];

const STATUS_STYLES: Record<string, string> = {
  requested: 'bg-amber-100 text-amber-700',
  scheduled: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-slate-100 text-slate-600',
  no_show: 'bg-red-100 text-red-700',
};

export default function CounsellingPage() {
  const [status, setStatus] = useState('all');
  const [items, setItems] = useState<SessionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', interest: '', scheduledAt: '', mode: 'call', notes: '' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/counselling', { params: { status, search, page, limit: 25 }, headers });
      setItems(res.data.data || []);
      setTotalPages(res.data.pagination?.totalPages || 1);
    } catch (err) {
      setError(axios.isAxiosError(err) ? err.response?.data?.error || 'Could not load sessions' : 'Could not load sessions');
    } finally {
      setLoading(false);
    }
  }, [status, search, page, token]);

  useEffect(() => {
    load();
  }, [load]);

  const openForm = () => {
    setForm({ name: '', phone: '', email: '', interest: '', scheduledAt: '', mode: 'call', notes: '' });
    setFormError('');
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return setFormError('Name and phone are required');
    setSaving(true);
    setFormError('');
    try {
      await axios.post(
        '/api/counselling',
        {
          ...form,
          scheduledAt: form.scheduledAt ? new Date(form.scheduledAt).toISOString() : undefined,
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

  const updateStatus = async (id: string, next: string) => {
    try {
      await axios.patch(`/api/counselling/${id}`, { status: next }, { headers });
      load();
    } catch {
      setError('Could not update session');
    }
  };

  const reschedule = async (item: SessionItem) => {
    const base = item.scheduledAt ? new Date(item.scheduledAt).getTime() : Date.now();
    const next = new Date(Math.max(Date.now(), base) + 86400000);
    try {
      await axios.patch(`/api/counselling/${item._id}`, { scheduledAt: next.toISOString() }, { headers });
      load();
    } catch {
      setError('Could not reschedule session');
    }
  };

  return (
    <AdminLayout title="Counselling">
      <PageHeader
        title="Counselling"
        description="Requests, appointments and completed sessions — each tied to a lead or student."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Admissions & CRM' }, { label: 'Counselling' }]}
        actions={
          <button
            type="button"
            onClick={openForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2348] text-white text-xs font-bold hover:bg-[#12305f] transition"
          >
            <Plus size={14} /> Schedule Session
          </button>
        }
      />

      <div className="flex flex-col md:flex-row gap-3 mb-4">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name, phone or email…"
          className="flex-1 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm bg-white dark:bg-[#071832] text-slate-800 dark:text-slate-100"
        />
        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => { setStatus(tab); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                status === tab
                  ? 'bg-[#0B2348] text-white dark:bg-[#D9A12E] dark:text-[#071832]'
                  : 'bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab === 'no_show' ? 'No show' : tab === 'all' ? 'All' : tab.charAt(0).toUpperCase() + tab.slice(1)}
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
          <EmptyState
            icon={CalendarClock}
            title="No counselling sessions"
            description="Schedule a session to book a counsellor call for a lead or student."
          />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((item) => (
              <li key={item._id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">{item.name}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold capitalize ${STATUS_STYLES[item.status] || ''}`}>
                      {item.status === 'no_show' ? 'No show' : item.status}
                    </span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-400">{item.mode}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.phone}{item.email ? ` • ${item.email}` : ''}{item.interest ? ` • ${item.interest}` : ''}
                  </p>
                  {item.scheduledAt && (
                    <p className="text-[11px] text-slate-400 mt-1">
                      {new Date(item.scheduledAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      {item.counsellorName ? ` • ${item.counsellorName}` : ''}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.status === 'requested' && (
                    <button type="button" onClick={() => updateStatus(item._id, 'scheduled')} className="px-2.5 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100">
                      Schedule
                    </button>
                  )}
                  {(item.status === 'requested' || item.status === 'scheduled') && (
                    <>
                      <button type="button" onClick={() => reschedule(item)} className="px-2.5 py-1.5 rounded-lg bg-amber-50 text-amber-700 text-xs font-bold hover:bg-amber-100">
                        +1 day
                      </button>
                      <button type="button" onClick={() => updateStatus(item._id, 'completed')} className="px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100">
                        Complete
                      </button>
                      <button type="button" onClick={() => updateStatus(item._id, 'cancelled')} className="px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold hover:bg-slate-200">
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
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
              <h3 className="font-bold text-slate-900 dark:text-slate-100">Schedule Counselling</h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-400"><X size={18} /></button>
            </div>

            {formError && <p className="text-xs text-red-600">{formError}</p>}

            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name *" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone *" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <input value={form.interest} onChange={(e) => setForm({ ...form, interest: e.target.value })} placeholder="Course interest" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <input type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]">
              <option value="call">Call</option>
              <option value="video">Video</option>
              <option value="in_person">In person</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Notes" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />

            <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-[#0B2348] text-white text-sm font-bold disabled:opacity-50">
              {saving ? 'Saving…' : 'Save Session'}
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
