'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import Link from 'next/link';
import AdminLayout from '@/components/admin/AdminLayout';
import PageHeader from '@/components/admin/ui/PageHeader';
import EmptyState from '@/components/admin/ui/EmptyState';
import { Bell, CheckCheck, Plus, X, Megaphone } from 'lucide-react';

interface NotificationItem {
  _id: string;
  type: string;
  title: string;
  message?: string;
  link?: string;
  readAt?: string | null;
  createdAt: string;
}

const TYPE_STYLES: Record<string, string> = {
  new_lead: 'bg-blue-100 text-blue-700',
  new_enquiry: 'bg-indigo-100 text-indigo-700',
  new_registration: 'bg-emerald-100 text-emerald-700',
  follow_up: 'bg-amber-100 text-amber-700',
  counselling: 'bg-violet-100 text-violet-700',
  application: 'bg-cyan-100 text-cyan-700',
  document: 'bg-orange-100 text-orange-700',
  payment: 'bg-green-100 text-green-700',
  security: 'bg-red-100 text-red-700',
  system: 'bg-slate-100 text-slate-600',
};

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', link: '', type: 'system' });
  const [saving, setSaving] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { Authorization: `Bearer ${token}` };

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axios.get('/api/admin/notifications', { params: { limit: 50 }, headers });
      setItems(res.data.data || []);
      setUnread(res.data.unreadCount || 0);
    } catch {
      setError('Could not load notifications');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const markRead = async (id: string) => {
    try {
      await axios.patch(`/api/admin/notifications/${id}`, {}, { headers });
      setItems((prev) => prev.map((n) => (n._id === id ? { ...n, readAt: new Date().toISOString() } : n)));
      setUnread((u) => Math.max(0, u - 1));
    } catch { /* noop */ }
  };

  const markAllRead = async () => {
    try {
      await axios.patch('/api/admin/notifications', {}, { headers });
      setItems((prev) => prev.map((n) => ({ ...n, readAt: n.readAt || new Date().toISOString() })));
      setUnread(0);
    } catch {
      setError('Could not mark notifications as read');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await axios.post('/api/admin/notifications', form, { headers });
      setShowForm(false);
      setForm({ title: '', message: '', link: '', type: 'system' });
      load();
    } catch {
      setError('Could not create announcement');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Notifications">
      <PageHeader
        title="Notifications"
        description="Your admin inbox — leads, enquiries, applications, payments and system alerts."
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Notifications' }]}
        actions={
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <CheckCheck size={14} /> Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0B2348] text-white text-xs font-bold hover:bg-[#12305f] transition"
            >
              <Megaphone size={14} /> Announce
            </button>
          </div>
        }
      />

      {error && (
        <div className="mb-3 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-[#0B2348] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState icon={Bell} title="No notifications" description="You're all caught up." />
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((n) => {
              const isRead = Boolean(n.readAt);
              const inner = (
                <div className={`p-4 flex items-start gap-3 ${isRead ? 'opacity-60' : ''}`}>
                  <span className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${isRead ? 'bg-slate-300' : 'bg-[#D9A12E]'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-bold text-sm text-slate-900 dark:text-slate-100">{n.title}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${TYPE_STYLES[n.type] || TYPE_STYLES.system}`}>
                        {n.type.replace(/_/g, ' ')}
                      </span>
                    </div>
                    {n.message && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>}
                    <p className="text-[11px] text-slate-400 mt-1">
                      {new Date(n.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                    </p>
                  </div>
                </div>
              );

              return (
                <li key={n._id}>
                  {n.link ? (
                    <Link href={n.link} onClick={() => !isRead && markRead(n._id)} className="block hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      {inner}
                    </Link>
                  ) : (
                    <button type="button" onClick={() => !isRead && markRead(n._id)} className="w-full text-left hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      {inner}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <form onClick={(e) => e.stopPropagation()} onSubmit={submit} className="bg-white dark:bg-[#0B2348] rounded-2xl w-full max-w-md p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">New Announcement</h3>
              <button type="button" onClick={() => setShowForm(false)} className="text-slate-400"><X size={18} /></button>
            </div>
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title *" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={3} placeholder="Message" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <input value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} placeholder="Link (optional, e.g. /admin/leads)" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]" />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm bg-white dark:bg-[#071832]">
              {Object.keys(TYPE_STYLES).map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
            </select>
            <button type="submit" disabled={saving || !form.title.trim()} className="w-full py-2.5 rounded-xl bg-[#0B2348] text-white text-sm font-bold disabled:opacity-50">
              {saving ? 'Sending…' : 'Send Announcement'}
            </button>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
